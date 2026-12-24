import type { ReactNode } from "react";

/**
 * Auth page shell: full-width page ground with a faint dotted field,
 * form column top-aligned under the header with page padding
 * (py-32) instead of vertically centered. No side borders (explicit
 * direction — supersedes the md.md framed-column rule here).
 *
 * Header replicates the main site's site-header exactly (height, surface,
 * Heming wordmark) so the loading animation morphs into [data-site-logo]
 * as on the landing site. The wordmark is a plain span, not a link, so
 * clicking it never resets the auth context.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(var(--dot-line) 1px, transparent 1px)",
          backgroundSize: "8px 8px",
          maskImage:
            "radial-gradient(ellipse 90% 60% at 50% 0%, black 0%, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 60% at 50% 0%, black 0%, transparent 70%)",
        }}
      />
      <header
        data-site-header
        className="sticky top-0 z-50 w-full border-b border-black/10 bg-white text-black dark:border-transparent dark:bg-[#0052FF] dark:text-white"
      >
        <div className="relative z-50 mx-auto grid h-[2.2rem] w-full max-w-[1660px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 md:px-10">
          <span
            data-site-logo
            className="shrink-0 font-[family-name:var(--font-heming)] text-sm font-medium tracking-tight text-black dark:text-white"
          >
            reru
          </span>
        </div>
      </header>
      <main className="relative flex flex-1 items-start justify-center px-5 py-32 sm:px-8">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
