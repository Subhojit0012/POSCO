# LOW LEVEL DESIGN

## API ENDPOINTS:

Client Endpoints:
```
    /properties
        - GET: Retrieve a list of properties with optional filtering and sorting parameters.
    /properties/:id
        - GET: Retrieve detailed information about a specific property by its ID.
```

Admin Endpoints:
```
    /admin/properties
        - GET: propertires list for admin with optional filtering and sorting parameters.
    /admin/properties/:id
        - GET: Retrieve detailed information about a specific property by its ID for admin.
    /admin/property
        - POST: Create a new property listing with details and images.
    /admin/property/:id
        - PUT: Update an existing property listing by its ID.
        - DELETE: Delete a property listing by its ID.
```

## Relational Diagram:

## MongoDB Document Model

```mermaid
flowchart LR
  U["users collection<br/>_id<br/>name<br/>email (unique)<br/>passwordHash<br/>role: user | admin<br/>favorites: [PropertyId]"]

  P["properties collection<br/>_id<br/>createdBy: UserId (admin)<br/>propertyName<br/>description<br/>price<br/>propertyType<br/>address: embedded document<br/>amenities: [String]<br/>images: [Image]<br/>contact: embedded document<br/>createdAt / updatedAt"]

  U -->|"admin creates/manages<br/>0..many properties"| P
  U -->|"favorites reference<br/>0..many properties"| P

```

**Modeling notes:**
- Keep buyers and admins in one `users` collection; distinguish them with `role: "client" | "admin"`.
- Embed values that belong to a property and are normally read with it—such as `address`, `images`, and listing contact details.
- Store favorite property IDs on the user. This models the many-to-many favorite relationship without duplicating property data.
- Use `createdBy` as a reference to the admin user, rather than a free-form owner string. You can query properties by that reference when needed.
- The current schemas in [User.model.js](<C:/Users/subho/OneDrive/Desktop/project-models/3Skill/Real%20Estate%20Final%20Project/server/src/models/User.model.js>) and [Property.model.js](<C:/Users/subho/OneDrive/Desktop/project-models/3Skill/Real%20Estate%20Final%20Project/server/src/models/Property.model.js>) still use buyer/seller roles and don’t yet match this agreed model. Update them to `user`/`admin` and the fields above as you implement the data layer.

# Authentication and Authorization:

