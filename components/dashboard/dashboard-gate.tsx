"use client";

import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { fetchMe, logout } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/**
 * Session gate for the /dashboard route: probes the backend session,
 * renders the dashboard when signed in, and sends signed-out visitors
 * to /login. The auth pages themselves move to the dashboard in place
 * (see AuthPage); this gate covers direct visits/bookmarks of
 * /dashboard. While probing it shows the dashboard header shape (same
 * h-[2.2rem] bar + [data-site-logo]) so the loading screen morph still
 * has its target.
 */
export function DashboardGate() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((user) => {
        if (cancelled) return;
        if (user) {
          setEmail(user.email);
          setIsNewUser(
            new URLSearchParams(window.location.search).get("signed_up") ===
              "1",
          );
        } else {
          router.replace("/login");
        }
        setResolved(true);
      })
      .catch(() => {
        if (!cancelled) router.replace("/login");
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Clear locally regardless; the cookie may already be gone.
    }
    router.replace("/login");
  }, [router]);

  if (email) {
    return (
      <DashboardPage
        email={email}
        isNewUser={isNewUser}
        onLogout={handleLogout}
      />
    );
  }

  if (resolved) return null;

  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(var(--dot-line) 1px, transparent 1px)",
          backgroundSize: "8px 8px",
          maskImage:
            "radial-gradient(ellipse 90% 50% at 50% 0%, black 0%, transparent 60%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 50% at 50% 0%, black 0%, transparent 60%)",
        }}
      />
      <header
        data-site-header
        className="sticky top-0 z-40 w-full bg-brand text-white"
      >
        <div className="relative z-40 mx-auto grid h-[2.2rem] w-full max-w-[1660px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 md:px-10">
          <span
            data-site-logo
            className="shrink-0 font-[family-name:var(--font-heming)] text-sm font-medium tracking-tight text-white"
          >
            reru
          </span>
        </div>
      </header>
      <p role="status" className="sr-only">
        Loading your dashboard…
      </p>
    </div>
  );
}
