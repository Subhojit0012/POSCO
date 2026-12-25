import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "./AuthContext";
import type { Property } from "./api";

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(price);
}

export function FavoriteButton({
  property,
  isFavorite,
}: {
  property: Property;
  isFavorite: boolean;
}) {
  const { user, status, setFavorite } = useAuth();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <span className="favorite-control">
        <Link
          className="favorite-button"
          to={`/login?returnTo=${encodeURIComponent(`${location.pathname}${location.search}`)}`}
          aria-label="Sign in to save this property"
          title="Sign in to save this property"
        >
          ♡
        </Link>
      </span>
    );
  }

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await setFavorite(property._id, !isFavorite);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update saved properties.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="favorite-control">
      <button
        className={`favorite-button${isFavorite ? " is-favorite" : ""}`}
        type="button"
        disabled={busy || status !== "authenticated"}
        onClick={toggle}
        aria-label={isFavorite ? "Remove from saved properties" : "Save this property"}
        aria-pressed={isFavorite}
        title={isFavorite ? "Remove from saved properties" : "Save this property"}
      >
        {isFavorite ? "♥" : "♡"}
      </button>
      {error && <span className="favorite-error" role="alert">{error}</span>}
    </span>
  );
}

export function PropertyCard({ property }: { property: Property }) {
  const { user } = useAuth();
  const isFavorite = user?.favorites.includes(property._id) ?? false;
  const image = property.images[0];
  const address = [property.address.city, property.address.state]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="property-card">
      <div className="property-card-image">
        {image ? (
          <img src={image.url} alt={image.altText || property.propertyName} loading="lazy" />
        ) : (
          <div className="image-placeholder" aria-label="No property image available">
            <span>H</span>
          </div>
        )}
        <span className="property-type">{property.propertyType}</span>
        <FavoriteButton property={property} isFavorite={isFavorite} />
      </div>
      <Link className="property-card-body" to={`/properties/${property._id}`}>
        <p className="property-location">{address || property.address.country}</p>
        <h2>{property.propertyName}</h2>
        <p className="property-price">{formatPrice(property.price)} <span>listed price</span></p>
        <span className="property-card-link">View details <span aria-hidden="true">→</span></span>
      </Link>
    </article>
  );
}
