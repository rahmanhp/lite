import { ArrowRightIcon } from "lite-icons-react";
import NextLink from "next/link";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref, sectionHref } from "@/lib/docs-nav";
import { GUTTER } from "./section";

const t = copy.home.cta;

/** Figma `Section / Call to action`: a `primary` band with Display/CTA, one white button and a text link. */
export function CallToAction() {
  const started = sectionHref("get-started");
  const kits = docHref("resources/figma-kits");
  return (
    <section aria-labelledby="cta-title" className={cn(GUTTER, "py-24 lg:py-32")}>
      <div className="flex flex-col items-center gap-6 rounded-xl bg-primary px-6 py-16 text-center text-primary-fg md:px-20 md:py-22">
        <h2 id="cta-title" className="text-display-cta-mobile text-balance md:text-display-cta-tablet lg:text-display-cta-laptop xl:text-display-cta">
          {t.title}
        </h2>
        <p className="max-w-150 text-body-lg text-pretty">{t.text}</p>
        {(started || kits) && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            {started && (
              <NextLink href={started} className="inline-flex h-11 items-center rounded-md bg-bg px-5 text-body font-medium text-fg transition-colors hover:bg-muted">
                {t.primary}
              </NextLink>
            )}
            {kits && (
              <NextLink href={kits} className="inline-flex items-center gap-1.5 rounded-sm text-body font-medium hover:underline">
                {t.secondary}
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </NextLink>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
