import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { SiteLogo } from "@/components/site-logo";
import { preview as copy } from "@/content/preview";
import { ActionsPreview } from "./actions";

/** Internal: never indexed, and a 404 on production (Vercel sets VERCEL_ENV at build time). */
export const metadata: Metadata = {
  title: copy.title,
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

const SECTIONS = [
  ["button", copy.sections.button.title],
  ["icon-button", copy.sections.iconButton.title],
  ["link", copy.sections.link.title],
  ["toggle", copy.sections.toggle.title],
  ["toggle-group", copy.sections.toggleGroup.title],
  ["button-group", copy.sections.buttonGroup.title],
] as const;

export default function PreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-10 px-5 py-8 sm:px-8 xl:px-20">
      <header>
        <NextLink href="/" className="inline-flex rounded-sm">
          <SiteLogo />
        </NextLink>
      </header>
      <div className="flex flex-col gap-3">
        <h1 className="text-h1-mobile md:text-h1">{copy.title}</h1>
        <p className="max-w-150 text-body text-fg-muted">{copy.lead}</p>
      </div>
      <nav aria-label={copy.nav}>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-small">
          {SECTIONS.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`} className="rounded-sm text-link hover:underline">
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex flex-col gap-10 pb-16">
        <ActionsPreview />
      </main>
    </div>
  );
}
