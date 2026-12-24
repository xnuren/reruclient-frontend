import { LoadingScreen } from "@/components/landing/loading-screen";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Archivo_Narrow, Inter } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";

// Per explicit direction for this dashboard surface: Inter (display,
// body, buttons) with Archivo Narrow for small uppercase labels only.
// This supersedes md.md §7's font stack for this project only —
// md.md itself is untouched.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const archivoNarrow = Archivo_Narrow({
  variable: "--font-archivo-narrow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Heming wordmark only — same local font file as the main site
// (/Desktop/reru/public/fonts), loaded identically (md.md §7).
const heming = localFont({
  src: "./fonts/Heming Variable.ttf",
  variable: "--font-heming",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "reru dashboard",
    template: "%s — reru dashboard",
  },
  description: "Sign in to the reru dashboard.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${archivoNarrow.variable} ${heming.variable} h-full antialiased`}
    >
      {/* Pre-paint OS theme init, same as the main site (md.md §1):
          toggle .dark from prefers-color-scheme before first paint and
          keep following OS changes live in both directions. */}
      <Script
        id="theme-init"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(){var m=window.matchMedia('(prefers-color-scheme: dark)');var f=function(){document.documentElement.classList.toggle('dark',m.matches)};f();if(m.addEventListener)m.addEventListener('change',f);})();`,
        }}
      />
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {/* Same initial-load animation as the main screens; runs once per
            document load, never on login<->signup context switches. */}
        <LoadingScreen />
        {children}
      </body>
    </html>
  );
}
