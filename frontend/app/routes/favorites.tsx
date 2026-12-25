import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Route } from "./+types/favorites";
import { useAuth } from "../components/user/AuthContext";
import { listFavoriteProperties, type Property } from "../components/user/api";
import { PropertyCard } from "../components/user/PropertyCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Saved homes | Haven" },
    { name: "description", content: "Return to the homes you have saved." },
  ];
}

export default function Favorites() {
  const { user, status, error: authError } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "anonymous") {
      navigate("/login?returnTo=%2Ffavorites", { replace: true });
    }
    if (status !== "authenticated") return;
    let active = true;
    setLoading(true);
    listFavoriteProperties()
      .then(({ favorites }) => {
        if (active) setProperties(favorites);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load saved homes.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, navigate]);

  if (!user) {
    return (
      <main className="page-container">
        <p className={`state-message${status === "error" ? " state-error" : ""}`} role={status === "error" ? "alert" : undefined}>
          {status === "error" ? authError : "Checking your account…"}
        </p>
      </main>
    );
  }

  const currentProperties = properties.filter((property) =>
    user.favorites.includes(property._id),
  );

  return (
    <main className="listing-section page-container favorites-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Your shortlist</p>
          <h1>Saved homes</h1>
        </div>
        <Link className="text-button" to="/">Explore all homes <span aria-hidden="true">→</span></Link>
      </div>
      {loading ? (
        <p className="state-message">Loading your saved homes…</p>
      ) : error ? (
        <p className="state-message state-error" role="alert">{error}</p>
      ) : currentProperties.length ? (
        <div className="property-grid">
          {currentProperties.map((property) => <PropertyCard key={property._id} property={property} />)}
        </div>
      ) : (
        <div className="empty-state">
          <span aria-hidden="true">♡</span>
          <h2>Your shortlist starts here</h2>
          <p>Save the homes that feel right, and they’ll be waiting here.</p>
          <Link className="button" to="/">Explore homes</Link>
        </div>
      )}
    </main>
  );
}
