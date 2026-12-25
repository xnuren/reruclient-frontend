import { AuthPage } from "@/components/auth/auth-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up",
};

// Same single auth page, preset to the signup context. Switching to
// login happens in place (no navigation); a signed-in session moves
// straight to the dashboard screen instead of the form.
export default function SignupPage() {
  return <AuthPage initialMode="signup" />;
}
