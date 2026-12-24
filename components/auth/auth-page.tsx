"use client";

import { MagicAuthForm } from "@/components/auth/magic-auth-form";
import { SocialLoginButtons } from "@/components/auth/social-login-buttons";
import { SegmentedButton } from "@/components/ui/button";
import { fetchMe, logout } from "@/lib/api";
import { Check } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export type AuthMode = "login" | "signup";
type AuthStage = "email" | "sent" | "done";

/**
 * The single auth page: login and signup are contexts of the same page,
 * switched instantly in place — no navigation, no reload, no loading
 * animation. The URL is synced with history.replaceState (no redirect)
 * so /login and /signup stay shareable; hard loads of those URLs (and
 * of /) render this same page preset to the matching context.
 *
 * Auth is passwordless magic-link against the separate backend
 * (server/): email + Turnstile -> emailed sign-in link -> clicking it
 * redirects back here with a session cookie. On mount the page probes
 * /api/auth/me and shows the signed-in state when a session exists.
 */
export function AuthPage({
  initialMode = "login",
}: {
  initialMode?: AuthMode;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  // Auth sub-stage, owned here so the shared heading can follow the
  // email -> sent -> done context changes on the same page.
  const [authStage, setAuthStage] = useState<AuthStage>("email");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mountedRef = useRef(false);

  // Move focus to the new heading after a mode switch (skip mount).
  // Stage switches are handled by the focus effect below (sent/done).
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [mode]);

  // Focus the heading when the "check your email" / signed-in stages appear.
  useEffect(() => {
    if (authStage === "done" || authStage === "sent") {
      headingRef.current?.focus();
    }
  }, [authStage]);

  // Existing backend session? Show the signed-in state directly.
  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((user) => {
        if (!cancelled && user) {
          setSessionEmail(user.email);
          // The magic-link redirect flags first-time signups with ?signed_up=1.
          setIsNewUser(
            new URLSearchParams(window.location.search).get("signed_up") ===
              "1",
          );
          setAuthStage("done");
        }
      })
      .catch(() => {
        // Backend unreachable: stay on the form; submit surfaces the error.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Magic-link failures redirect back here with ?auth_error=<code>.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Legacy auth_error (custom backend) + Better Auth's ?error=INVALID_TOKEN.
    const code = params.get("auth_error") ?? params.get("error");
    if (!code) return;
    const messages: Record<string, string> = {
      invalid_link: "That sign-in link is invalid. Request a new one below.",
      expired_link:
        "That sign-in link has expired. Request a new one below.",
      no_account: "No account found for that email. Sign up to continue.",
      INVALID_TOKEN:
        "That sign-in link is invalid or has expired. Request a new one below.",
    };
    // One-shot URL param read on mount — no reactive source to subscribe to.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLinkError(
      messages[code] ?? "That sign-in link didn’t work. Request a new one below.",
    );
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Login <-> signup flips swap context instantly in state; the motion
  // `layout` wrappers below glide shared sections to their new places
  // and the changed texts crossfade in place (no whole-block fade).
  function switchMode(next: AuthMode) {
    if (next === mode) return;
    setMode(next);
    setAuthStage("email");
    window.history.replaceState(
      null,
      "",
      next === "login" ? "/login" : "/signup",
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Clear local state regardless; the cookie may already be gone.
    } finally {
      setLoggingOut(false);
      setSessionEmail(null);
      setIsNewUser(false);
      setAuthStage("email");
      setMode("login");
      window.history.replaceState(null, "", "/login");
    }
  }

  const isLogin = mode === "login";
  const heading =
    authStage === "done"
      ? "You're signed in"
      : authStage === "sent"
        ? "Almost there!"
        : isLogin
          ? "Welcome Back"
          : "Create your account";

  return (
    <MotionConfig reducedMotion="user">
    <motion.div layout className="space-y-4">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className={`font-display text-3xl font-medium tracking-tight outline-none sm:text-4xl${authStage === "sent" ? " text-center" : ""}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={heading}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="block"
          >
            {heading}
          </motion.span>
        </AnimatePresence>
      </h1>

      {authStage === "done" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid h-11 w-11 shrink-0 place-items-center bg-brand text-white"
            >
              <Check strokeWidth={1.5} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-medium">
                {isNewUser ? "Account created" : "Signed in"}
              </p>
              <p className="truncate text-sm text-black/60 dark:text-white/60">
                {sessionEmail}
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-black/60 dark:text-white/60">
            Your backend session is active. The dashboard itself isn’t part
            of this frontend yet.
          </p>
          <SegmentedButton
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full"
          >
            {loggingOut ? "Logging out…" : "Log out"}
          </SegmentedButton>
        </div>
      ) : (
        <>
          {linkError ? (
            <p
              role="alert"
              className="border border-black/15 bg-field px-4 py-3 text-xs leading-relaxed text-black/85 dark:border-white/15 dark:text-white/85"
            >
              {linkError}
            </p>
          ) : null}

          <MagicAuthForm intent={mode} onStageChange={setAuthStage} />

          {authStage === "email" ? <SocialLoginButtons mode={mode} /> : null}

          {authStage === "email" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm text-black/60 dark:text-white/60">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mode}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="inline-block"
                >
                  {isLogin ? "No account yet? " : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => switchMode(isLogin ? "signup" : "login")}
                    className="font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {isLogin ? "Sign up" : "Log in"}
                  </button>
                </motion.span>
              </AnimatePresence>
            </p>
            <p className="text-[11px] leading-relaxed text-black/45 dark:text-white/45">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="inline-block"
                >
                  {isLogin ? "By signing in," : "By creating an account,"}
                </motion.span>
              </AnimatePresence>{" "}
              you agree to the{" "}
              <a
                href="https://reru.io/legal/terms-and-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:hover:text-white"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="https://reru.io/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:hover:text-white"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
          ) : null}
        </>
      )}
    </motion.div>
    </MotionConfig>
  );
}
