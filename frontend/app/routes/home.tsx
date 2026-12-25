import type { Route } from "./+types/home";
import { PropertyBrowse } from "../components/user/PropertyBrowse";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Haven | Find a place to belong" },
    { name: "description", content: "Explore homes and find your next chapter with Haven." },
  ];
}

export default function Home() {
  return <PropertyBrowse />;
}
