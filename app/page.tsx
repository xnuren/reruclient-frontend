import { AuthPage } from "@/components/auth/auth-page";

// Single auth page: renders directly at "/" (no redirect). Login/signup
// are contexts switched in place by AuthPage, which also moves to the
// dashboard screen when a session exists.
export default function RootPage() {
  return <AuthPage />;
}
