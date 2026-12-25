"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

function numericValue(text: string) {
  const parsed = Number(text.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

const variants = {
  initial: (rising: boolean) => ({
    y: rising ? "100%" : "-100%",
    opacity: 0.35,
  }),
  animate: { y: "0%", opacity: 1 },
  exit: (rising: boolean) => ({
    y: rising ? "-100%" : "100%",
    opacity: 0.35,
  }),
};

/**
 * Rolls a formatted stat up when the value rises and down when it falls.
 */
export function AnimatedStat({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [motionState, setMotionState] = useState({
    value,
    rising: true,
  });

  if (motionState.value !== value) {
    setMotionState({
      value,
      rising: numericValue(value) >= numericValue(motionState.value),
    });
  }

  if (reduceMotion) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={`relative inline-flex overflow-hidden ${className ?? ""}`}>
      <AnimatePresence initial={false} mode="popLayout" custom={motionState.rising}>
        <motion.span
          key={value}
          custom={motionState.rising}
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
