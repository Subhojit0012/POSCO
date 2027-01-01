import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("properties", "routes/properties.tsx"),
  route("properties/:propertyId", "routes/property-detail.tsx"),
  route("signup", "routes/signup.tsx"),
  route("login", "routes/login.tsx"),
  route("favorites", "routes/favorites.tsx"),
  route("admin/*", "routes/admin.tsx"),
] satisfies RouteConfig;
