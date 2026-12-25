import type { Route } from "./+types/signup";
import { AuthForm } from "../components/user/AuthForm";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Create an account | Haven" }];
}

export default function Signup() {
  return <AuthForm mode="signup" />;
}
