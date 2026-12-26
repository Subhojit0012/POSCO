import { useActionState, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "./AuthContext";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const requestedReturn = searchParams.get("returnTo");
  const returnTo =
    requestedReturn?.startsWith("/") && !requestedReturn.startsWith("//")
      ? requestedReturn
      : "/";
  const switchRoute = isSignup ? "/login" : "/signup";
  const switchTo = requestedReturn
    ? `${switchRoute}?returnTo=${encodeURIComponent(requestedReturn)}`
    : switchRoute;

  async function submit(_previousError: string | null, formData: FormData) {
    try {
      const submittedEmail = formData.get("email");
      const submittedPassword = formData.get("password");
      if (
        typeof submittedEmail !== "string" ||
        typeof submittedPassword !== "string"
      ) {
        return "Email and password are required.";
      }

      if (isSignup) {
        const submittedName = formData.get("name");
        if (typeof submittedName !== "string" || !submittedName.trim()) {
          return "Name is required.";
        }
        await register(submittedName, submittedEmail, submittedPassword);
      } else {
        await login(submittedEmail, submittedPassword);
      }
      navigate(returnTo, { replace: true });
      return null;
    } catch (requestError) {
      return (
        requestError instanceof Error
          ? requestError.message
          : "The request could not be completed."
      );
    }
  }

  const [error, formAction, submitting] = useActionState(submit, null);

  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Find a place to belong</p>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Save the homes you love and keep your search in one place."
            : "Sign in to see your saved homes and continue exploring."}
        </p>
        <form className="auth-form" action={formAction}>
          {isSignup && (
            <label>
              Full name
              <input
                autoComplete="name"
                name="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              autoComplete="email"
              type="email"
              name="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              type="password"
              name="password"
              minLength={isSignup ? 8 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
            />
            {isSignup && <span className="field-hint">Use at least 8 characters.</span>}
          </label>
          {error && !submitting && <p className="form-error" role="alert">{error}</p>}
          <button className="button auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to Haven?"}{" "}
          <Link to={switchTo}>
            {isSignup ? "Log in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
