import {
  BellStrokeIcon,
  CalendarStrokeIcon,
  CodeStrokeIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  MagnifyingStrokeIcon,
  StarStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.foundations;
type FoundationId = (typeof t.cards)[number]["id"];

const SWATCHES = ["bg-primary", "bg-primary-subtle", "bg-fg", "bg-muted", "bg-success", "bg-warning", "bg-danger", "bg-info"];
const BARS = [32, 52, 80, 100, 40, 62, 82, 40, 58, 78, 100];

/** Small pictures of each foundation, drawn with the tokens they describe (decorative). */
const PICTURES: Record<FoundationId, ReactNode> = {
  color: (
    <div className="flex flex-wrap justify-center gap-2">
      {SWATCHES.map((swatch) => (
        <span key={swatch} className={cn("size-9 rounded-full border border-line", swatch)} />
      ))}
    </div>
  ),
  typography: (
    <div className="flex flex-col items-center gap-1">
      <span className="text-display-section leading-none text-fg">{t.typeSample}</span>
      <span className="text-caption text-fg-muted">{t.typeMeta}</span>
    </div>
  ),
  layout: (
    <div className="flex h-26 items-end gap-1.5">
      {BARS.map((height, i) => (
        <span key={i} className={cn("w-4 rounded-sm", height >= 80 || height === 32 || height === 40 ? "bg-primary" : "bg-primary-subtle")} style={{ height: `${height}%` }} />
      ))}
    </div>
  ),
  shapes: (
    <div className="flex gap-3 sm:gap-5 [&>span]:size-13 sm:[&>span]:size-16">
      <span className="rounded-sm border border-line-strong" />
      <span className="rounded-lg border border-line-strong" />
      <span className="rounded-xl border border-line-strong" />
      <span className="rounded-full border-2 border-link" />
    </div>
  ),
  elevation: (
    <div className="flex gap-4">
      {(["shadow-sm", "shadow-md", "shadow-lg"] as const).map((shadow) => (
        <span key={shadow} className={cn("flex size-20 items-center justify-center rounded-lg bg-bg text-small text-fg-muted", shadow)}>
          {shadow.replace("shadow-", "")}
        </span>
      ))}
    </div>
  ),
  materials: (
    <div className="relative h-32 w-60 overflow-hidden rounded-lg border border-line bg-bg">
      <div className="absolute inset-x-4 top-10 flex flex-wrap gap-2">
        <span className="h-7 w-15 rounded-md bg-primary" />
        <span className="h-7 w-15 rounded-md bg-success" />
        <span className="h-7 w-26 rounded-md bg-info" />
        <span className="h-7 w-15 rounded-md bg-danger" />
      </div>
      <div className="absolute inset-x-0 top-0 h-16 border-b border-line bg-material-bar backdrop-blur-bar" />
    </div>
  ),
  motion: (
    <div className="flex flex-col gap-3">
      {t.motion.map((label, i) => (
        <span key={label} className="flex items-center gap-4 text-caption text-fg-muted">
          <span className="h-1.5 rounded-full bg-primary" style={{ width: `${3.75 + i * 1.875}rem` }} />
          <span className="size-3 rounded-full bg-primary" />
          {label}
        </span>
      ))}
    </div>
  ),
  iconography: (
    <div className="flex gap-6 text-fg [&_svg]:size-5">
      <HomeStrokeIcon />
      <MagnifyingStrokeIcon />
      <HeartStrokeIcon />
      <BellStrokeIcon />
      <CalendarStrokeIcon />
      <StarStrokeIcon />
      <CodeStrokeIcon />
    </div>
  ),
};

/** Figma `Section / Foundations`: eight cards, each with a picture made of its own tokens. */
export function Foundations() {
  return (
    <HomeSection id="foundations" eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
        {t.cards.map((card, i) => (
          <li
            key={card.id}
            className={cn("flex min-w-0", i < 6 ? "lg:col-span-2" : "lg:col-span-3")}
          >
            <SpotlightCard className="min-w-0 flex-1 rounded-xl bg-surface p-3 pb-6">
            <div aria-hidden="true" className="flex h-45 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg px-4">
              {PICTURES[card.id]}
            </div>
            <div className="flex flex-1 flex-col gap-2 px-3">
              <h3 className="text-h4 text-fg">{card.title}</h3>
              <p className="text-small text-fg-muted">{card.text}</p>
              <ArrowLink href={docHref(`foundations/${card.id}`)} className="mt-auto pt-2 text-small">
                {t.readMore}
                <span className="sr-only"> {card.title}</span>
              </ArrowLink>
            </div>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
