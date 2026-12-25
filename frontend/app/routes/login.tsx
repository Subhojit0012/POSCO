import type { Route } from "./+types/login";
import { AuthForm } from "../components/user/AuthForm";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Log in | Haven" }];
}

export default function Login() {
  return <AuthForm mode="login" />;
}
