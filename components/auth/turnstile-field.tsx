"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
// Local-dev token used only when no site key is configured (.env.local),
// so the simulated flow stays testable during design review. A real
// deployment must set NEXT_PUBLIC_TURNSTILE_SITE_KEY; the future backend
// must verify the token server-side with the Turnstile secret key.
const DEV_PLACEHOLDER_TOKEN = "dev-placeholder-token";

type TurnstileFieldProps = {
  /** Reports the current token (null until solved / after expiry). */
  onToken: (token: string | null) => void;
  /** Bump to remount the widget (reset after a simulated submit). */
  resetSignal: number;
};

export function TurnstileField({ onToken, resetSignal }: TurnstileFieldProps) {
  const [failed, setFailed] = useState(false);

  // Keep the latest callback without making the effect below depend on
  // its identity (parents pass inline arrows).
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    // Placeholder mode: report the dev token on mount and again whenever
    // the parent bumps resetSignal after a simulated submit. With a real
    // key, token changes flow through the widget callbacks below.
    if (!SITE_KEY) {
      onTokenRef.current(DEV_PLACEHOLDER_TOKEN);
    }
  }, [resetSignal]);

  return (
    <div>
      {SITE_KEY ? (
        // The widget renders inside Cloudflare's cross-origin iframe, so
        // its internal box border cannot be removed from page CSS.
        // (Invisible/execute mode would hide it entirely — not used here
        // so verification stays visible and gates the submit button.)
        <Turnstile
          key={resetSignal}
          siteKey={SITE_KEY}
          options={{ theme: "auto", size: "flexible" }}
          onSuccess={(token) => {
            setFailed(false);
            onToken(token);
          }}
          onExpire={() => onToken(null)}
          onError={() => {
            setFailed(true);
            onToken(null);
          }}
        />
      ) : (
        <div
          aria-hidden
          className="grid h-[65px] place-items-center px-3 text-center text-xs text-black/45 dark:text-white/45"
        >
          Turnstile placeholder — set NEXT_PUBLIC_TURNSTILE_SITE_KEY
        </div>
      )}
      {failed ? (
        <p className="text-xs text-black/85 dark:text-white/85">
          Verification failed. Check your connection and try again.
        </p>
      ) : null}
    </div>
  );
}
