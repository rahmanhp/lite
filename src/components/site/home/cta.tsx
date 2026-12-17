import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { en as copy } from "@/content/en";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { docHref, sectionHref } from "@/lib/docs-nav";
import { GUTTER } from "./section";

const t = copy.home.cta;

/** One floating tile: a `bg` card with `shadow-lg`; its component scales down on small screens. */
const TILE =
  "absolute flex items-center justify-center rounded-md bg-bg shadow-lg md:rounded-lg lg:rounded-xl [&>*]:scale-60 md:[&>*]:scale-75 lg:[&>*]:scale-100";

/**
 * Figma `Floating` in `Section / Call to action`: real Lite components on tiles around the band. Four corner tiles
 * up to tablet, six from laptop (the middle two sit beside the actions). Decoration only, so it is `inert`.
 */
function Floating() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none absolute inset-0">
      <div className={cn(TILE, "-top-1.5 -left-1 size-10 -rotate-12 md:size-14 lg:top-10 lg:left-7 lg:size-20 xl:top-12 xl:left-12")}>
        <Switch defaultChecked />
      </div>
      <div className={cn(TILE, "bottom-9 left-28 hidden size-14 rotate-8 opacity-60 lg:flex xl:bottom-30 xl:left-46")}>
        <Checkbox size="lg" defaultChecked />
      </div>
      <div className={cn(TILE, "-bottom-0.5 -left-2 size-10 rotate-14 opacity-60 md:size-14 lg:bottom-13 lg:-left-3 lg:size-16 lg:opacity-100 xl:bottom-19 xl:-left-5.5")}>
        <RadioGroup defaultValue="on">
          <RadioGroupItem value="on" size="lg" />
        </RadioGroup>
      </div>
      <div className={cn(TILE, "-top-1.5 -right-0.5 size-10 rotate-10 opacity-60 md:size-14 lg:top-8 lg:right-14 lg:size-16 lg:opacity-100 xl:top-10")}>
        <Avatar size={40}>
          <AvatarFallback>{t.floating.avatar}</AvatarFallback>
        </Avatar>
      </div>
      <div className={cn(TILE, "right-40 bottom-7 hidden size-18 -rotate-8 lg:flex xl:right-47 xl:bottom-28")}>
        <Spinner size={24} />
      </div>
      <div className={cn(TILE, "-right-2 -bottom-2 size-10 -rotate-14 md:size-14 lg:bottom-15 lg:size-16 lg:opacity-60 xl:bottom-21")}>
        <Badge size="md">{t.floating.badge}</Badge>
      </div>
    </div>
  );
}

/** Figma `Section / Call to action`: a `primary` band with floating components, Display/CTA, a white button and a link. */
export function CallToAction() {
  const started = sectionHref("get-started");
  const kits = docHref("resources/figma-kits");
  return (
    <section aria-labelledby="cta-title" className={cn(GUTTER, "py-24 lg:py-32")}>
      <div className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-xl bg-primary px-6 py-16 text-center text-primary-fg md:px-20 md:py-22">
        <Floating />
        <h2 id="cta-title" className="relative text-display-cta-mobile text-balance md:text-display-cta-tablet lg:text-display-cta-laptop xl:text-display-cta">
          {t.title}
        </h2>
        <p className="relative max-w-150 text-body-lg text-pretty">{t.text}</p>
        {(started || kits) && (
          <div className="relative mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            {started && (
              <NextLink href={started} className="inline-flex h-11 items-center rounded-md bg-bg px-5 text-body font-medium text-fg transition-colors hover:bg-muted">
                {t.primary}
              </NextLink>
            )}
            {kits && (
              <NextLink href={kits} className="inline-flex items-center gap-1.5 rounded-sm text-body font-medium hover:underline">
                {t.secondary}
                <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
              </NextLink>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
