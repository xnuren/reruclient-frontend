import { LoadingScreen } from "@/components/landing/loading-screen";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Archivo_Narrow, Inter, Manrope } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";

// Dashboard + auth: Manrope for display/body, Archivo Narrow for
// uppercase labels only — same pairing as the landing site.
const manrope = Manrope({
  variable: "--font-manrope",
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

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Dashboard numbers: Overused Grotesk, same file as the landing site.
const overusedGrotesk = localFont({
  src: "./fonts/OverusedGrotesk-VF.ttf",
  variable: "--font-overused-grotesk",
  display: "swap",
  weight: "200 900",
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
      className={`${manrope.variable} ${archivoNarrow.variable} ${inter.variable} ${overusedGrotesk.variable} ${heming.variable} h-full antialiased`}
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
