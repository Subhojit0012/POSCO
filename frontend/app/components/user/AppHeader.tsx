import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth } from "./AuthContext";

export function AppHeader() {
  const { user, status, error, logout } = useAuth();
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    setLogoutError(null);
    try {
      await logout();
    } catch (requestError) {
      setLogoutError(
        requestError instanceof Error
          ? requestError.message
          : "Could not sign out.",
      );
    }
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" to="/" aria-label="Haven home">
          <span className="brand-mark" aria-hidden="true">H</span>
          <span>haven<span className="brand-period">.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Explore</NavLink>
          <NavLink to="/properties">Properties</NavLink>
          {user && <NavLink to="/favorites">Saved homes</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="account-nav">
          {status === "loading" ? (
            <span className="account-loading">Checking account…</span>
          ) : user ? (
            <>
              <span className="account-name">Hi, {user.name}</span>
              <button className="button button-small button-outline" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">Log in</Link>
              <Link className="button button-small" to="/signup">Sign up</Link>
            </>
          )}
        </div>
      </div>
      {(error || logoutError) && (
        <p className="site-notice" role="status">{logoutError || error}</p>
      )}
    </header>
  );
}
