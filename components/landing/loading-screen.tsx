"use client";

/**
 * Ported from the main reru site (/Desktop/reru/components/landing/
 * loading-screen.tsx): minimum 1.7s visible (200ms reduced-motion),
 * "reru.io" + rotating concentric ring slide in from the right, then the
 * wordmark morphs into the header logo ([data-site-logo]) on exit.
 * Mounted once in app/layout.tsx so it only runs on initial page load —
 * auth context switches (login <-> signup) never retrigger it.
 */
import { useEffect, useRef, useState } from "react";
import { animate, motion } from "motion/react";
import { ConcentricRing } from "@/components/loading-ui/concentric-ring";

const MIN_VISIBLE_MS = 1700;
const MOVE_MS = 800;

export function LoadingScreen() {
  const [phase, setPhase] = useState<"show" | "move" | "gone">("show");
  const overlayRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const minimum = reduce ? 200 : MIN_VISIBLE_MS;
    const started = performance.now();
    let loaded = document.readyState === "complete";
    let finished = false;

    const finish = () => {
      if (finished || !loaded || performance.now() - started < minimum) return;
      finished = true;
      setPhase("move");
    };

    const onLoad = () => {
      loaded = true;
      finish();
    };

    window.addEventListener("load", onLoad);
    const timer = window.setInterval(() => {
      if (finished) {
        window.clearInterval(timer);
        return;
      }
      finish();
    }, 80);
    document.body.style.overflow = "hidden";
    finish();

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearInterval(timer);
      document.body.style.overflow = "";
      document.documentElement.removeAttribute("data-loader-exit");
    };
  }, []);

  useEffect(() => {
    if (phase !== "move") return;
    let done = false;
    const word = wordRef.current;
    const ring = ringRef.current;
    const overlay = overlayRef.current;
    const logo = document.querySelector<HTMLElement>("[data-site-logo]");
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    document.documentElement.dataset.loaderExit = "";
    document.documentElement.dataset.loaderSettled = "";
    if (header) {
      header.style.opacity = "1";
      header.style.visibility = "visible";
    }

    const finish = () => {
      if (done) return;
      done = true;
      document.documentElement.removeAttribute("data-loader-exit");
      document.body.style.overflow = "";
      setPhase("gone");
    };

    if (reduce || !word || !logo) {
      finish();
      return;
    }

    const wordRect = word.getBoundingClientRect();
    const logoRect = logo.getBoundingClientRect();
    const logoStyle = getComputedStyle(logo);
    const dx =
      logoRect.left + Number.parseFloat(logoStyle.paddingLeft) - wordRect.left;
    const dy =
      logoRect.top + Number.parseFloat(logoStyle.paddingTop) - wordRect.top;
    const logoColor = logoStyle.color || "#171717";
    const startColor = document.documentElement.classList.contains("dark")
      ? "#ffffff"
      : "#000000";

    const move = animate(
      word,
      { x: dx, y: dy, color: [startColor, startColor, logoColor] },
      { duration: MOVE_MS / 1000, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] },
    );
    if (ring) {
      animate(ring, { opacity: 0 }, { duration: 0.28, ease: "easeOut" });
    }
    if (overlay) {
      animate(
        overlay,
        { opacity: 0 },
        { duration: 0.42, delay: 0.38, ease: [0.4, 0, 0.2, 1] },
      );
    }

    const timeout = window.setTimeout(finish, MOVE_MS + 40);
    void Promise.resolve(move).then(finish);

    return () => {
      done = true;
      window.clearTimeout(timeout);
      move.stop();
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <>
      <style>{`
        html[data-loader-exit] [data-site-logo] {
          opacity: 0 !important;
        }
      `}</style>
      <div
        ref={overlayRef}
        role="status"
        aria-live="polite"
        aria-label="Loading reru.io"
        className="fixed inset-0 z-[100] bg-white dark:bg-black"
      />
      <motion.div
        initial={{ x: "72vw", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-0 z-[101] flex items-center justify-center"
      >
        <div className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <p ref={wordRef} className="m-0 text-black dark:text-white">
            reru.io
          </p>
          <span ref={ringRef} className="inline-flex text-black dark:text-white">
            <ConcentricRing className="size-[1em]" />
          </span>
        </div>
      </motion.div>
    </>
  );
}
