import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/property-detail";
import { useAuth } from "../components/user/AuthContext";
import { getProperty, type Property } from "../components/user/api";
import { FavoriteButton, formatPrice } from "../components/user/PropertyCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Property details | Haven" },
    { name: "description", content: "Explore property details and seller contact information." },
  ];
}

export default function PropertyDetail() {
  const { propertyId } = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!propertyId) return;
    let active = true;
    setLoading(true);
    setError(null);
    getProperty(propertyId)
      .then(({ property: result }) => {
        if (active) setProperty(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load this property.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [propertyId]);

  if (loading) return <main className="page-container"><p className="state-message">Loading property details…</p></main>;
  if (error) return <main className="page-container"><p className="state-message state-error" role="alert">{error}</p><Link className="text-button" to="/">Return to homes</Link></main>;
  if (!property) return null;

  const location = [
    property.address.street,
    property.address.city,
    property.address.state,
    property.address.postalCode,
    property.address.country,
  ].filter(Boolean).join(", ");

  return (
    <main className="page-container detail-page">
      <Link className="back-link" to="/">← Back to all homes</Link>
      <div className="detail-heading">
        <div>
          <p className="eyebrow">{property.propertyType} · {property.address.city}, {property.address.state}</p>
          <h1>{property.propertyName}</h1>
          <p className="detail-location">{location}</p>
        </div>
        <div className="detail-price-actions">
          <p className="detail-price">{formatPrice(property.price)} <span>listed price</span></p>
          <FavoriteButton
            property={property}
            isFavorite={user?.favorites.includes(property._id) ?? false}
          />
        </div>
      </div>
      <div className="detail-gallery">
        {property.images.length ? property.images.map((image, index) => (
          <img
            key={image.publicId}
            src={image.url}
            alt={image.altText || `${property.propertyName}, image ${index + 1}`}
          />
        )) : (
          <div className="image-placeholder detail-placeholder"><span>H</span><p>Property photos coming soon</p></div>
        )}
      </div>
      <div className="detail-columns">
        <section className="detail-main">
          <div className="detail-section">
            <p className="eyebrow">About this home</p>
            <h2>A little more about the place</h2>
            <p className="detail-description">{property.description}</p>
          </div>
          {!!property.amenities.length && (
            <div className="detail-section">
              <p className="eyebrow">The details</p>
              <h2>Features & amenities</h2>
              <ul className="amenity-list">
                {property.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}
              </ul>
            </div>
          )}
        </section>
        <aside className="contact-card">
          <p className="eyebrow">Make an introduction</p>
          <h2>Talk to the property contact</h2>
          <p className="contact-name">{property.contact.name}</p>
          <a className="contact-link" href={`mailto:${property.contact.email}`}>{property.contact.email}</a>
          {property.contact.phone && <a className="contact-link" href={`tel:${property.contact.phone}`}>{property.contact.phone}</a>}
          {!user && <p className="contact-note">Create an account to save this home for later.</p>}
        </aside>
      </div>
    </main>
  );
}
