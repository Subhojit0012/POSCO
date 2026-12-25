import type { Route } from "./+types/properties";
import { PropertyBrowse } from "../components/user/PropertyBrowse";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Explore properties | Haven" },
    { name: "description", content: "Browse available homes and search by location." },
  ];
}

export default function Properties() {
  return <PropertyBrowse />;
}
