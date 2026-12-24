"use client";

import { AuthCheckbox } from "@/components/auth/auth-checkbox";
import { AuthTextField } from "@/components/auth/auth-text-field";
import { SimulatedNotice } from "@/components/auth/simulated-notice";
import { TurnstileField } from "@/components/auth/turnstile-field";
import { ConcentricRing } from "@/components/loading-ui/concentric-ring";
import { SegmentedButton } from "@/components/ui/button";
import {
  ApiError,
  requestMagicLink,
  resendMagicLink,
  type AuthIntent,
} from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_COOLDOWN_SECONDS = 30;
const MAGIC_LINK_HOURLY_FALLBACK_SECONDS = 60 * 60;

type AuthStage = "email" | "sent";

/**
 * Passwordless magic-link auth form, shared by login and signup:
 *  1. "email" — work email + Turnstile (+ Remember me on login),
 *     button asks the backend (server/ on port 4000) to email a
 *     temporary sign-in link.
 *  2. "sent"  — "Almost there!" state: the link was emailed; clicking
 *     it continues authentication and redirects back signed in.
 *     Resend with cooldown, or go back to fix the email.
 * In backend dev mode the link is returned by the API and shown here;
 * with SMTP configured it arrives by email instead.
 */
export function MagicAuthForm({
  intent,
  onStageChange,
}: {
  intent: AuthIntent;
  onStageChange?: (stage: AuthStage) => void;
}) {
  const isLogin = intent === "login";

  const [stage, setStage] = useState<AuthStage>("email");
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [tokenError, setTokenError] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  // Sent-stage state
  const [devLink, setDevLink] = useState<string | null>(null);
  const [sentError, setSentError] = useState<string | undefined>(undefined);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  // Login <-> signup flips keep the typed email (and widget token) — the
  // input stays mounted and glides to its new place via `layout`; only
  // the stage and errors reset.
  /* eslint-disable react-hooks/set-state-in-effect -- prop-change sync: flipping intent resets stage/errors synchronously */
  useEffect(() => {
    setStage("email");
    setEmailError(undefined);
    setTokenError(undefined);
    setSentError(undefined);
    onStageChange?.("email");
  }, [intent, onStageChange]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function goToStage(next: AuthStage) {
    setStage(next);
    onStageChange?.(next);
  }

  function resetWidget() {
    setToken(null);
    setResetSignal((signal) => signal + 1);
  }

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let nextError: string | undefined;
    if (!email.trim()) {
      nextError = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextError = "Enter a valid email address.";
    }
    setEmailError(nextError);

    if (!token) {
      setTokenError("Complete the verification above first.");
      return;
    }
    setTokenError(undefined);
    if (nextError) return;

    setSubmitting(true);
    try {
      const result = await requestMagicLink(
        email.trim(),
        token,
        intent,
        isLogin && remember,
      );
      setDevLink(result.devMagicLink ?? null);
      setSentError(undefined);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      resetWidget();
      goToStage("sent");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "TURNSTILE_FAILED" || error.code === "NETWORK_ERROR") {
          setTokenError(error.message);
          resetWidget();
        } else if (error.code === "VALIDATION_ERROR") {
          setEmailError(error.message);
          resetWidget();
        } else if (error.code === "MULTIPLE_ATTEMPTS") {
          setTokenError("Multiple Attempts Error");
          resetWidget();
        } else if (error.code === "MAGIC_LINK_COOLDOWN") {
          setTokenError(
            `${error.message} Try again in ${error.retryAfterSeconds ?? RESEND_COOLDOWN_SECONDS}s.`,
          );
          resetWidget();
        } else {
          setTokenError(error.message);
        }
      } else {
        setTokenError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (resending || cooldown > 0) return;
    setResending(true);
    try {
      const result = await resendMagicLink(
        email.trim(),
        intent,
        isLogin && remember,
      );
      setDevLink(result.devMagicLink ?? null);
      setSentError(undefined);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      if (error instanceof ApiError && error.code === "MULTIPLE_ATTEMPTS") {
        setSentError("Multiple Attempts Error");
        setCooldown(error.retryAfterSeconds ?? MAGIC_LINK_HOURLY_FALLBACK_SECONDS);
      } else if (error instanceof ApiError && error.code === "MAGIC_LINK_COOLDOWN") {
        setCooldown(error.retryAfterSeconds ?? RESEND_COOLDOWN_SECONDS);
      } else if (error instanceof ApiError) {
        setSentError(
          error.code === "MAGIC_LINK_NOT_FOUND"
            ? "That link request has expired. Go back and request a new one."
            : error.message,
        );
      } else {
        setSentError("Something went wrong. Please try again.");
      }
    } finally {
      setResending(false);
    }
  }

  if (stage === "sent") {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="space-y-4 text-center"
      >
        <p className="text-sm leading-relaxed text-black/60 dark:text-white/60">
          We’ve sent you an email at{" "}
          <span className="font-medium text-black dark:text-white">
            {email.trim()}
          </span>
          . Please follow the instructions in the email.
        </p>

        {devLink ? (
          <div className="space-y-2 text-left">
            <SimulatedNotice>
              Dev mode — no email was sent.{" "}
              <a
                href={devLink}
                className="font-medium text-brand underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Open the sign-in link
              </a>{" "}
              to continue.
            </SimulatedNotice>
            {/* The exact link the email contains — click or copy it. */}
            <a
              href={devLink}
              className="block select-all break-all border border-black/10 bg-field px-3 py-2 text-xs leading-relaxed text-black/70 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:border-white/10 dark:text-white/70 dark:hover:text-white"
            >
              {devLink}
            </a>
          </div>
        ) : null}

        {sentError ? (
          <p role="alert" className="text-xs text-black/85 dark:text-white/85">
            {sentError}
          </p>
        ) : null}

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="h-11 w-full border border-black/15 bg-transparent text-base text-black transition-colors hover:border-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/20 dark:text-white dark:hover:border-white/50"
        >
          {resending
            ? "Sending…"
            : cooldown > 0
              ? `Resend verification email in ${cooldown}s`
              : "Resend verification email"}
        </button>

        <button
          type="button"
          onClick={() => goToStage("email")}
          className="inline-flex items-center gap-1.5 text-sm text-black/60 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:text-white/60 dark:hover:text-white"
        >
          <ArrowLeft strokeWidth={1.25} className="h-4 w-4" />
          Wrong email? Go back
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleEmailSubmit} noValidate className="space-y-4">
      <motion.div layout>
        <AuthTextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Email Address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
          required
        />
      </motion.div>

      <AnimatePresence initial={false} mode="popLayout">
        {isLogin ? (
          <motion.div
            key="remember-me"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <AuthCheckbox
              id="remember-me"
              checked={remember}
              onCheckedChange={setRemember}
            >
              Remember me
            </AuthCheckbox>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div layout>
        <div className="space-y-2">
          <TurnstileField onToken={setToken} resetSignal={resetSignal} />
          {tokenError ? (
            <p className="text-xs text-black/85 dark:text-white/85">
              {tokenError}
            </p>
          ) : null}
        </div>
      </motion.div>

      <motion.div layout>
        <div className="space-y-4">
          <SegmentedButton
            type="submit"
            disabled={submitting || !token}
            className="w-full"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2.5">
                <ConcentricRing
                  aria-hidden
                  className="h-[18px] w-[18px] shrink-0"
                />
                Continue
              </span>
            ) : (
              "Continue"
            )}
          </SegmentedButton>
          {!token && !submitting ? (
            <p className="text-[11px] text-black/45 dark:text-white/45">
              Complete verification to continue.
            </p>
          ) : null}
        </div>
      </motion.div>
    </form>
  );
}
