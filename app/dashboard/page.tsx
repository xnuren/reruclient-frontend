import { DashboardGate } from "@/components/dashboard/dashboard-gate";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

// Signed-in users land on the dashboard screen; signed-out visitors
// are sent to /login by DashboardGate. The auth pages reach the same
// screen in place after the magic-link redirect.
export default function DashboardRoutePage() {
  return <DashboardGate />;
}
