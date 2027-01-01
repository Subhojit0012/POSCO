import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createAdminProperty,
  deleteAdminProperty,
  deleteAdminUser,
  listAdminProperties,
  listAdminUsers,
  updateAdminProperty,
  updateAdminUserRole,
  uploadAdminPropertyImages,
  type AdminUser,
  type Property,
  type PropertyImage,
} from "../user/api";
import { useAuth } from "../user/AuthContext";

type View = "overview" | "users" | "properties";

type PropertyForm = {
  propertyName: string;
  description: string;
  price: string;
  propertyType: string;
  status: "active" | "inactive";
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  amenities: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  images: PropertyImage[];
};

const emptyForm: PropertyForm = {
  propertyName: "",
  description: "",
  price: "",
  propertyType: "apartment",
  status: "active",
  street: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  amenities: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  images: [],
};

function propertyToForm(property: Property): PropertyForm {
  return {
    propertyName: property.propertyName,
    description: property.description,
    price: String(property.price),
    propertyType: property.propertyType,
    status: property.status ?? "active",
    street: property.address.street ?? "",
    city: property.address.city,
    state: property.address.state,
    country: property.address.country,
    postalCode: property.address.postalCode ?? "",
    amenities: property.amenities.join(", "),
    contactName: property.contact.name,
    contactEmail: property.contact.email,
    contactPhone: property.contact.phone ?? "",
    images: property.images,
  };
}

export function AdminDashboard() {
  const { user } = useAuth();
  const [view, setView] = useState<View>("overview");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userRole, setUserRole] = useState("all");
  const [propertySearch, setPropertySearch] = useState("");
  const [propertyStatus, setPropertyStatus] = useState("all");
  const [propertyType, setPropertyType] = useState("all");
  const [minimumPrice, setMinimumPrice] = useState("");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PropertyForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [userResult, propertyResult] = await Promise.all([
        listAdminUsers(),
        listAdminProperties(),
      ]);
      setUsers(userResult.users);
      setProperties(propertyResult.properties);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const visibleUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    return users.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query);
      return matchesSearch && (userRole === "all" || item.role === userRole);
    });
  }, [users, userSearch, userRole]);

  const visibleProperties = useMemo(() => {
    const query = propertySearch.trim().toLowerCase();
    return properties.filter((property) => {
      const matchesSearch =
        !query ||
        `${property.propertyName} ${property.address.city} ${property.address.state} ${property.propertyType}`
          .toLowerCase()
          .includes(query);
      const matchesStatus =
        propertyStatus === "all" ||
        (property.status ?? "active") === propertyStatus;
      const matchesType =
        propertyType === "all" || property.propertyType === propertyType;
      const matchesMinimum =
        minimumPrice === "" || property.price >= Number(minimumPrice);
      const matchesMaximum =
        maximumPrice === "" || property.price <= Number(maximumPrice);
      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesMinimum &&
        matchesMaximum
      );
    });
  }, [
    properties,
    propertySearch,
    propertyStatus,
    propertyType,
    minimumPrice,
    maximumPrice,
  ]);

  async function changeUserRole(account: AdminUser, role: "user" | "admin") {
    if (account.role === role) return;
    try {
      const result = await updateAdminUserRole(account._id, role);
      setUsers((current) =>
        current.map((item) => (item._id === account._id ? result.user : item)),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update role.",
      );
    }
  }

  async function removeUser(account: AdminUser) {
    if (account._id === user?.id) {
      setError("You cannot delete your current administrator account.");
      return;
    }
    if (
      !window.confirm(`Delete ${account.name}? This action cannot be undone.`)
    )
      return;
    try {
      await deleteAdminUser(account._id);
      setUsers((current) => current.filter((item) => item._id !== account._id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete user.",
      );
    }
  }

  function openCreate() {
    setEditingProperty(null);
    setForm({
      ...emptyForm,
      contactName: user?.name ?? "",
      contactEmail: user?.email ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(property: Property) {
    setEditingProperty(property);
    setForm(propertyToForm(property));
    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (!saving) setFormOpen(false);
  }

  async function handleImageUpload(files: FileList | null) {
    if (!files?.length) return;
    if (form.images.length + files.length > 5) {
      setFormError("A property can have at most 5 images.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const result = await uploadAdminPropertyImages(Array.from(files));
      setForm((current) => ({
        ...current,
        images: [...current.images, ...result.images],
      }));
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Could not upload images.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function submitProperty(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    const price = Number(form.price);
    if (!form.propertyName.trim() || !form.description.trim()) {
      setFormError("Name and description are required.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError("Price must be zero or a positive number.");
      return;
    }
    if (!form.city.trim() || !form.state.trim() || !form.country.trim()) {
      setFormError("City, state, and country are required.");
      return;
    }
    if (!form.contactName.trim() || !form.contactEmail.trim()) {
      setFormError("Contact name and email are required.");
      return;
    }
    const payload = {
      propertyName: form.propertyName.trim(),
      description: form.description.trim(),
      price,
      propertyType: form.propertyType,
      status: form.status,
      address: {
        street: form.street.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        postalCode: form.postalCode.trim() || undefined,
      },
      amenities: form.amenities
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      contact: {
        name: form.contactName.trim(),
        email: form.contactEmail.trim(),
        phone: form.contactPhone.trim() || undefined,
      },
      images: form.images,
    };
    setSaving(true);
    try {
      if (editingProperty) {
        const result = await updateAdminProperty(editingProperty._id, payload);
        setProperties((current) =>
          current.map((item) =>
            item._id === editingProperty._id ? result.property : item,
          ),
        );
      } else {
        const result = await createAdminProperty(payload);
        setProperties((current) => [result.property, ...current]);
      }
      setFormOpen(false);
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save property.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeProperty(property: Property) {
    if (
      !window.confirm(
        `Delete "${property.propertyName}"? This action cannot be undone.`,
      )
    )
      return;
    try {
      await deleteAdminProperty(property._id);
      setProperties((current) =>
        current.filter((item) => item._id !== property._id),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete property.",
      );
    }
  }

  async function togglePropertyStatus(property: Property) {
    const status =
      (property.status ?? "active") === "active" ? "inactive" : "active";
    try {
      const result = await updateAdminProperty(property._id, { status });
      setProperties((current) =>
        current.map((item) =>
          item._id === property._id ? result.property : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update status.",
      );
    }
  }

  const activeCount = properties.filter(
    (item) => (item.status ?? "active") === "active",
  ).length;
  const inactiveCount = properties.length - activeCount;

  return (
    <main className="admin-page">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <p className="admin-eyebrow">Haven control</p>
        <nav>
          <button
            className={view === "overview" ? "active" : ""}
            onClick={() => setView("overview")}
          >
            Overview
          </button>
          <button
            className={view === "users" ? "active" : ""}
            onClick={() => setView("users")}
          >
            Users <span>{users.length}</span>
          </button>
          <button
            className={view === "properties" ? "active" : ""}
            onClick={() => setView("properties")}
          >
            Properties <span>{properties.length}</span>
          </button>
        </nav>
      </aside>

      <section className="admin-content">
        <header className="admin-heading">
          <div>
            <p className="admin-eyebrow">Administration</p>
            <h1>
              {view === "overview"
                ? "Dashboard"
                : view === "users"
                  ? "Users"
                  : "Properties"}
            </h1>
          </div>
          {view === "properties" && (
            <button className="button" onClick={openCreate}>
              Add property
            </button>
          )}
        </header>

        {error && (
          <p className="form-error admin-alert" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <p className="state-message">Loading dashboard...</p>
        ) : view === "overview" ? (
          <>
            <div className="admin-stats">
              <article>
                <span>Total users</span>
                <strong>{users.length}</strong>
              </article>
              <article>
                <span>Properties</span>
                <strong>{properties.length}</strong>
              </article>
              <article>
                <span>Active listings</span>
                <strong>{activeCount}</strong>
              </article>
              <article>
                <span>Inactive listings</span>
                <strong>{inactiveCount}</strong>
              </article>
            </div>
            <div className="admin-overview-grid">
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <h2>Recent users</h2>
                  <button onClick={() => setView("users")}>View all</button>
                </div>
                {users.slice(0, 5).map((account) => (
                  <div className="admin-list-row" key={account._id}>
                    <div>
                      <strong>{account.name}</strong>
                      <span>{account.email}</span>
                    </div>
                    <span className={`role-badge ${account.role}`}>
                      {account.role}
                    </span>
                  </div>
                ))}
              </section>
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <h2>Recent properties</h2>
                  <button onClick={() => setView("properties")}>
                    View all
                  </button>
                </div>
                {properties.slice(0, 5).map((property) => (
                  <div className="admin-list-row" key={property._id}>
                    <div>
                      <strong>{property.propertyName}</strong>
                      <span>
                        {property.address.city}, {property.address.state}
                      </span>
                    </div>
                    <span
                      className={`status-badge ${property.status ?? "active"}`}
                    >
                      {property.status ?? "active"}
                    </span>
                  </div>
                ))}
              </section>
            </div>
          </>
        ) : view === "users" ? (
          <section className="admin-panel admin-table-panel">
            <div className="admin-toolbar">
              <label>
                <span className="sr-only">Search users</span>
                <input
                  value={userSearch}
                  onChange={(event) => setUserSearch(event.target.value)}
                  placeholder="Search users..."
                />
              </label>
              <select
                aria-label="Filter user role"
                value={userRole}
                onChange={(event) => setUserRole(event.target.value)}
              >
                <option value="all">All roles</option>
                <option value="user">Users</option>
                <option value="admin">Admins</option>
              </select>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((account) => (
                    <tr key={account._id}>
                      <td>{account.name}</td>
                      <td>{account.email}</td>
                      <td>
                        <select
                          aria-label={`Role for ${account.name}`}
                          value={account.role}
                          onChange={(event) =>
                            void changeUserRole(
                              account,
                              event.target.value as "user" | "admin",
                            )
                          }
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="admin-actions">
                        <button
                          className="danger-link"
                          onClick={() => void removeUser(account)}
                          disabled={account._id === user?.id}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visibleUsers.length === 0 && (
              <p className="state-message">No users match this search.</p>
            )}
          </section>
        ) : (
          <section className="admin-panel admin-table-panel">
            <div className="admin-toolbar admin-property-toolbar">
              <label>
                <span className="sr-only">Search properties</span>
                <input
                  value={propertySearch}
                  onChange={(event) => setPropertySearch(event.target.value)}
                  placeholder="Search properties..."
                />
              </label>
              <select
                aria-label="Filter property type"
                value={propertyType}
                onChange={(event) => setPropertyType(event.target.value)}
              >
                <option value="all">All types</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="building">Building</option>
                <option value="land">Land</option>
                <option value="commercial">Commercial</option>
                <option value="other">Other</option>
              </select>
              <select
                aria-label="Filter property status"
                value={propertyStatus}
                onChange={(event) => setPropertyStatus(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                className="admin-price-filter"
                type="number"
                min="0"
                aria-label="Minimum property price"
                placeholder="Min price"
                value={minimumPrice}
                onChange={(event) => setMinimumPrice(event.target.value)}
              />
              <input
                className="admin-price-filter"
                type="number"
                min="0"
                aria-label="Maximum property price"
                placeholder="Max price"
                value={maximumPrice}
                onChange={(event) => setMaximumPrice(event.target.value)}
              />
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProperties.map((property) => (
                    <tr key={property._id}>
                      <td>
                        <strong>{property.propertyName}</strong>
                        <span className="table-subtext">
                          {property.propertyType}
                        </span>
                      </td>
                      <td>
                        {property.address.city}, {property.address.state}
                      </td>
                      <td>
                        {new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 0,
                        }).format(property.price)}
                      </td>
                      <td>
                        <button
                          className={`status-toggle ${property.status ?? "active"}`}
                          onClick={() => void togglePropertyStatus(property)}
                        >
                          {property.status ?? "active"}
                        </button>
                      </td>
                      <td className="admin-actions">
                        <button onClick={() => openEdit(property)}>Edit</button>
                        <button
                          className="danger-link"
                          onClick={() => void removeProperty(property)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visibleProperties.length === 0 && (
              <p className="state-message">
                No properties match these filters.
              </p>
            )}
          </section>
        )}
      </section>

      {formOpen && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) =>
            event.target === event.currentTarget && closeForm()
          }
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="property-form-title"
          >
            <header>
              <div>
                <p className="admin-eyebrow">Listing</p>
                <h2 id="property-form-title">
                  {editingProperty ? "Edit property" : "Add property"}
                </h2>
              </div>
              <button
                className="modal-close"
                aria-label="Close"
                onClick={closeForm}
              >
                ×
              </button>
            </header>
            <form onSubmit={submitProperty} className="admin-property-form">
              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="admin-form-grid">
                <label className="wide">
                  Property name
                  <input
                    value={form.propertyName}
                    onChange={(event) =>
                      setForm({ ...form, propertyName: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Property type
                  <select
                    value={form.propertyType}
                    onChange={(event) =>
                      setForm({ ...form, propertyType: event.target.value })
                    }
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="building">Building</option>
                    <option value="land">Land</option>
                    <option value="commercial">Commercial</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label>
                  Price
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(event) =>
                      setForm({ ...form, price: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as "active" | "inactive",
                      })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
                <label className="wide">
                  Description
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) =>
                      setForm({ ...form, description: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Street
                  <input
                    value={form.street}
                    onChange={(event) =>
                      setForm({ ...form, street: event.target.value })
                    }
                  />
                </label>
                <label>
                  City
                  <input
                    value={form.city}
                    onChange={(event) =>
                      setForm({ ...form, city: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  State
                  <input
                    value={form.state}
                    onChange={(event) =>
                      setForm({ ...form, state: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Country
                  <input
                    value={form.country}
                    onChange={(event) =>
                      setForm({ ...form, country: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Postal code
                  <input
                    value={form.postalCode}
                    onChange={(event) =>
                      setForm({ ...form, postalCode: event.target.value })
                    }
                  />
                </label>
                <label className="wide">
                  Amenities
                  <input
                    value={form.amenities}
                    onChange={(event) =>
                      setForm({ ...form, amenities: event.target.value })
                    }
                    placeholder="Pool, gym, parking"
                  />
                </label>
                <label>
                  Contact name
                  <input
                    value={form.contactName}
                    onChange={(event) =>
                      setForm({ ...form, contactName: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Contact email
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(event) =>
                      setForm({ ...form, contactEmail: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Contact phone
                  <input
                    value={form.contactPhone}
                    onChange={(event) =>
                      setForm({ ...form, contactPhone: event.target.value })
                    }
                  />
                </label>
              </div>
              <div className="admin-image-field">
                <label>
                  Images <span>{form.images.length}/5</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(event) =>
                      void handleImageUpload(event.target.files)
                    }
                  />
                </label>
                {form.images.length > 0 && (
                  <div className="admin-image-list">
                    {form.images.map((image, index) => (
                      <div key={image.publicId}>
                        <img
                          src={image.url}
                          alt={image.altText || form.propertyName || "Property"}
                        />
                        <button
                          type="button"
                          aria-label={`Remove image ${index + 1}`}
                          onClick={() =>
                            setForm({
                              ...form,
                              images: form.images.filter(
                                (_, imageIndex) => imageIndex !== index,
                              ),
                            })
                          }
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <footer>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button className="button" type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingProperty
                      ? "Save changes"
                      : "Create property"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
