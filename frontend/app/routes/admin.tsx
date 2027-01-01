import type { Route } from "./+types/admin";
import { Link, Navigate } from "react-router";
import { AdminDashboard } from "../components/admin/AdminDashboard";
import { useAuth } from "../components/user/AuthContext";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin dashboard | Haven" },
    { name: "description", content: "Manage Haven users and property listings." },
  ];
}

export default function AdminRoute() {
  const { user, status } = useAuth();

  if (status === "loading") {
    return <main className="admin-loading">Checking administrator access...</main>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "admin") {
    return (
      <main className="admin-denied">
        <h1>Administrator access required</h1>
        <p>This account does not have permission to manage Haven.</p>
        <Link className="button" to="/properties">Browse properties</Link>
      </main>
    );
  }

  return <AdminDashboard />;
}
