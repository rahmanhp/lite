import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@liteds/fonts/sans.css";
import "@liteds/fonts/mono.css";
import "./globals.css";

import { ScrollBars } from "@/components/site/scroll-bars";
import { KEYBOARD_SCRIPT } from "@/lib/keyboard";
import { FAVICON_SCRIPT, THEME_SCRIPT } from "@/lib/theme";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

const verification = process.env.GOOGLE_SITE_VERIFICATION || SITE.googleSiteVerification;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: copy.meta.title, template: `%s · ${SITE.name}` },
  description: copy.meta.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: [...copy.meta.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    url: SITE.url,
    siteName: SITE.name,
    locale: SITE.locale.replace("-", "_"),
    type: "website",
  },
  twitter: { card: "summary_large_image", title: copy.meta.ogTitle, description: copy.meta.ogDescription },
  verification: verification ? { google: verification } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme script may set `data-theme` before React hydrates, hence suppressHydrationWarning on <html> only.
    // data-scroll-behavior: Next.js turns the CSS smooth scroll off while it changes routes, so a new page opens at the top.
    <html lang={SITE.lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + KEYBOARD_SCRIPT + ";" + FAVICON_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-bg text-body text-fg antialiased">
        {children}
        <ScrollBars />
        {/* Cookieless, anonymous page views and Core Web Vitals (Vercel). */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
