
import type { Metadata } from "next";
import ElectionLoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Election Portal | Login",
  description: "Election Management System Secure Login",
};

export default function LoginPage() {
  return <ElectionLoginForm />;
}
