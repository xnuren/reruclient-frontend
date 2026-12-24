import { AuthPage } from "@/components/auth/auth-page";
import { AuthShell } from "@/components/auth/auth-shell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in",
};

// Same single auth page, preset to the login context. Switching to
// signup happens in place (no navigation).
export default function LoginPage() {
  return (
    <AuthShell>
      <AuthPage initialMode="login" />
    </AuthShell>
  );
}
