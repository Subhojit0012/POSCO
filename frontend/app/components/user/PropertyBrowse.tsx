import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { useAuth } from "./AuthContext";
import { listProperties, type Property } from "./api";
import { PropertyCard } from "./PropertyCard";

export function PropertyBrowse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [state, setState] = useState(searchParams.get("state") || "");
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const queryString = searchParams.toString();

  useEffect(() => {
    const filters = new URLSearchParams(queryString);
    setCity(filters.get("city") || "");
    setState(filters.get("state") || "");
  }, [queryString]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listProperties(new URLSearchParams(queryString))
      .then(({ properties: results }) => {
        if (active) setProperties(results);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load properties.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryString]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filters = new URLSearchParams();
    if (city.trim()) filters.set("city", city.trim());
    if (state.trim()) filters.set("state", state.trim());
    setSearchParams(filters);
  }

  function clearSearch() {
    setCity("");
    setState("");
    setSearchParams(new URLSearchParams());
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">A better way to find home</p>
          <h1>Make room for <em>what matters.</em></h1>
          <p className="hero-copy">
            Thoughtfully chosen homes, in the places you want to be.
          </p>
          <form className="search-panel" onSubmit={search}>
            <label>
              <span>City</span>
              <input
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Where do you want to live?"
              />
            </label>
            <label>
              <span>State</span>
              <input
                value={state}
                onChange={(event) => setState(event.target.value)}
                placeholder="Any state"
              />
            </label>
            <button className="button" type="submit">Search homes <span aria-hidden="true">→</span></button>
          </form>
        </div>
        <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
      </section>

      <section className="listing-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Explore the collection</p>
            <h2>{queryString ? "Homes for your search" : "Find your next chapter"}</h2>
          </div>
          {queryString && (
            <button className="text-button" type="button" onClick={clearSearch}>
              Clear search
            </button>
          )}
        </div>
        {loading ? (
          <p className="state-message">Finding available homes…</p>
        ) : error ? (
          <p className="state-message state-error" role="alert">{error}</p>
        ) : properties.length ? (
          <div className="property-grid">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">⌂</span>
            <h3>No homes found just yet</h3>
            <p>Try another city or state to discover more properties.</p>
          </div>
        )}
        {!user && (
          <div className="save-callout">
            <span>Keep your favorites close.</span>
            <Link to="/signup">Create a free account <span aria-hidden="true">→</span></Link>
          </div>
        )}
      </section>
    </main>
  );
}
