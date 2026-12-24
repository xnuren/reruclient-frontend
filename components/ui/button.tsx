import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Primary form CTA: a single full-width solid segment (md.md §9 colors:
 * black segment in light / white segment in dark, blue on hover).
 * Square corners, blue focus ring, height matches text inputs (h-11).
 *
 * The visible text is the accessible name — never add a differing aria-label.
 */
export function SegmentedButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`group flex h-11 items-stretch text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <span className="flex flex-1 items-center justify-center bg-black px-5 font-display text-base font-medium text-white transition-colors duration-300 group-hover:bg-brand group-hover:text-white dark:bg-white dark:text-black dark:group-hover:bg-brand dark:group-hover:text-white">
        {children}
      </span>
    </button>
  );
}
