import { AuthPage } from "@/components/auth/auth-page";
import { AuthShell } from "@/components/auth/auth-shell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up",
};

// Same single auth page, preset to the signup context. Switching to
// login happens in place (no navigation).
export default function SignupPage() {
  return (
    <AuthShell>
      <AuthPage initialMode="signup" />
    </AuthShell>
  );
}
