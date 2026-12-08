import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { id as copy } from "@/content/id";

// Next.js adds `noindex` to every 404 response by itself.
export const metadata: Metadata = { title: copy.notFound.title };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-240 flex-1 flex-col items-start justify-center gap-4 px-5 py-24 sm:px-8">
        <p className="text-small font-medium text-fg-muted">{copy.notFound.eyebrow}</p>
        <h1 className="text-h1">{copy.notFound.title}</h1>
        <p className="text-body text-fg-muted">{copy.notFound.text}</p>
        <Link href="/" className="mt-2 inline-flex h-11 items-center rounded-md bg-primary px-5 text-small font-semibold text-primary-fg transition-colors hover:bg-primary-hover">
          {copy.notFound.back}
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
