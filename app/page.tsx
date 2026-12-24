import { AuthPage } from "@/components/auth/auth-page";
import { AuthShell } from "@/components/auth/auth-shell";

// Single auth page: renders directly at "/" (no redirect). Login/signup
// are contexts switched in place by AuthPage.
export default function RootPage() {
  return (
    <AuthShell>
      <AuthPage />
    </AuthShell>
  );
}
