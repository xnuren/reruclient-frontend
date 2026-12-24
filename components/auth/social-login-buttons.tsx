"use client";

import {
  GithubIcon,
  GoogleIcon,
} from "@/components/auth/social-icons";
import { SimulatedNotice } from "@/components/auth/simulated-notice";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Provider = "google" | "github";

const PROVIDERS: {
  id: Provider;
  name: string;
  Icon: (props: { className?: string }) => React.ReactNode;
}[] = [
  { id: "google", name: "Google", Icon: GoogleIcon },
  { id: "github", name: "GitHub", Icon: GithubIcon },
];

/**
 * Google / GitHub sign-in buttons — simulation only. Stacked full-width
 * (h-11, same height as the text inputs and primary submit), labeled
 * "Sign in with X" / "Sign up with X" by context. Clicking shows a
 * brief "Connecting…" state, then the demo notice. No OAuth redirect,
 * no API call, no cookie. Square borderless buttons with the same
 * deep-grey fill as the text inputs, blue hover fill (md.md §9/§11).
 * Monochrome marks via currentColor.
 */
export function SocialLoginButtons({
  mode,
}: {
  mode: "login" | "signup";
}) {
  const [connecting, setConnecting] = useState<Provider | null>(null);
  const [notice, setNotice] = useState<Provider | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function handleClick(provider: Provider) {
    setNotice(null);
    setConnecting(provider);
    timerRef.current = window.setTimeout(() => {
      setConnecting(null);
      setNotice(provider);
    }, 900);
  }

  const verb = mode === "login" ? "Sign in" : "Sign up";

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3">
        {PROVIDERS.map(({ id, name, Icon }) => (
          <button
            key={id}
            type="button"
            disabled={connecting !== null}
            onClick={() => handleClick(id)}
            className="flex h-11 items-center justify-center gap-3 bg-field px-4 text-base font-medium text-black transition-colors duration-300 hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-60 dark:text-white dark:hover:bg-brand"
          >
            <Icon className="h-5 w-5 shrink-0" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={connecting === id ? "connecting" : verb}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="inline-block"
              >
                {connecting === id ? "Connecting…" : `${verb} with ${name}`}
              </motion.span>
            </AnimatePresence>
          </button>
        ))}
      </div>

      {notice ? (
        <SimulatedNotice>
          {notice === "google" ? "Google" : "GitHub"}{" "}
          {mode === "login" ? "sign-in" : "sign-up"} is simulated. No OAuth
          flow was started and you were not signed in.
        </SimulatedNotice>
      ) : null}
    </div>
  );
}
