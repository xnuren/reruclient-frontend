/**
 * Honest demo notice for not-yet-wired actions (md.md §17):
 * dead demo actions must say so in small print. Rendered with
 * role="status" after a simulated submit.
 */
import type { ReactNode } from "react";

export function SimulatedNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="border border-brand/30 bg-brand/[0.06] px-4 py-3 text-xs leading-relaxed text-black/85 dark:text-white/85"
    >
      <span className="font-medium">Demo only.</span> {children}
    </p>
  );
}
