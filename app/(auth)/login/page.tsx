import { AuthPage } from "@/components/auth/auth-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in",
};

// Same single auth page, preset to the login context. Switching to
// signup happens in place (no navigation); a signed-in session moves
// straight to the dashboard screen instead of the form.
export default function LoginPage() {
  return <AuthPage initialMode="login" />;
}
