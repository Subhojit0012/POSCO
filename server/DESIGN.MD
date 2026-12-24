# Low-Level Design

## API Contract

The API is versioned under `/api`. The endpoints below describe the target contract; only `GET /api/health` is implemented in the initial foundation.

### Public and User Endpoints

```text
GET    /api/properties                 Search active properties
GET    /api/properties/:id             Read property details
POST   /api/auth/register              Register as a user
POST   /api/auth/login                 Start a user session
POST   /api/auth/logout                End the current session
GET    /api/auth/me                    Read the current user profile
GET    /api/users/me                    Read the current user profile
PATCH  /api/users/me                    Update the current user's name
GET    /api/users/me/favorites         List saved properties
PUT    /api/users/me/favorites/:id     Save a property
DELETE /api/users/me/favorites/:id     Remove a saved property
```

### Admin Endpoints

```text
GET    /api/admin/properties           List properties for management
POST   /api/admin/properties           Create a property
GET    /api/admin/properties/:id       Read a property
PATCH  /api/admin/properties/:id       Update a property
DELETE /api/admin/properties/:id       Delete a property
POST   /api/admin/properties/images   Upload property images to Cloudinary
GET    /api/admin/users                List accounts
PATCH  /api/admin/users/:id            Change a user's role
DELETE /api/admin/users/:id            Delete an account
```

All property writes are admin-only. Public registration creates a `user`; an admin account is provisioned separately.

`POST /api/admin/properties/images` accepts up to 5 multipart files named `images` (JPG/JPEG, PNG, or WebP; 10 MB maximum per file) and returns `{ images: [{ url, publicId }] }`. Property create/update requests store these image objects as JSON. On property updates, omit `images` to preserve the current list or provide the complete desired list to remove omitted Cloudinary assets.

## MongoDB Document Model

```mermaid
flowchart LR
  U["users collection<br/>_id<br/>name<br/>email (unique, lowercase)<br/>passwordHash (hidden by default)<br/>role: user | admin<br/>favorites: [PropertyId]<br/>createdAt / updatedAt"]

  P["properties collection<br/>_id<br/>createdBy: UserId (admin)<br/>propertyName<br/>description<br/>price<br/>propertyType<br/>address: embedded document<br/>amenities: [String]<br/>images: [{url, publicId, altText}]<br/>contact: embedded document<br/>status: active | inactive<br/>createdAt / updatedAt"]

  U -->|"admin creates/manages 0..many"| P
  U -->|"favorites reference 0..many"| P
```

### Modeling Notes

- `users` has exactly two roles: `user` and `admin`. Buyers are ordinary users; admins create and manage listings.
- `favorites` stores property ObjectIds, not copies of property documents.
- Address, image metadata, and listing contact information are embedded because they are read and updated with the property.
- `createdBy` references the admin who created a listing. Contact details describe the listing contact and are not the same as an account relationship.
- The unique email index supports account lookup. Property indexes support status/type/price, location, and amenity filtering.
