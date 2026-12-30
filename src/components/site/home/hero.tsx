import { ArrowRightStrokeIcon, ColorPaletteStrokeIcon, GridFourStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { Button } from "@/components/ui/button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref, sectionHref } from "@/lib/docs-nav";
import { SITE } from "@/lib/site";
import { CountUp } from "../motion";
import { PlatformLink } from "../platform-link";
import { GUTTER } from "./section";
import { Stage } from "./stage";

const t = copy.home;

/** An icon tile inside the headline, sized in em so it follows the Display/Hero size at every breakpoint. */
function Tile({ tone, children }: { tone: "primary" | "subtle" | "muted"; children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-[0.06em] inline-flex h-[0.86em] w-[1.24em] translate-y-[-0.06em] items-center justify-center rounded-[0.22em] align-middle [&_svg]:size-[0.36em] [&_svg]:animate-hero-icon",
        tone === "primary" && "bg-primary text-primary-fg",
        tone === "subtle" && "bg-primary-subtle text-link",
        tone === "muted" && "bg-muted text-fg",
      )}
    >
      {children}
    </span>
  );
}

/** One line of the headline (from 1280px), which comes in after the one above it. */
function Line({ at, children }: { at: number; children: React.ReactNode }) {
  return (
    <span className="relative animate-hero-line xl:block" style={{ animationDelay: `calc(var(--duration-fast) * ${at})` }}>
      {children}
    </span>
  );
}

/** Figma `Hero`: announcement, the headline with three icon tiles, intro with the two actions, stats and the stage. */
export function Hero() {
  const [design, build, clear, every, screen] = t.headline;
  const started = sectionHref("get-started");
  const components = sectionHref("components");
  const kits = docHref("resources/figma-kits");

  return (
    <div className="relative overflow-hidden">
      {/* Figma `Hero glow`: soft primary light behind the top right of the hero. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-400 bg-[radial-gradient(45%_35%_at_85%_30%,var(--color-primary-subtle),transparent),radial-gradient(35%_30%_at_95%_55%,var(--color-primary-subtle),transparent)] opacity-90"
      />
      <div className={cn(GUTTER, "relative flex flex-col gap-10 pt-16 lg:pt-22")}>
        {kits ? (
          <NextLink
            href={kits}
            className="inline-flex items-center gap-2.5 self-start rounded-full bg-primary-subtle py-1 pr-3.5 pl-1 text-small font-medium text-link transition-colors hover:bg-primary-subtle/70"
          >
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-caption text-primary-fg">{t.announcement.badge}</span>
            {t.announcement.text}
            <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
          </NextLink>
        ) : (
          <p className="inline-flex items-center gap-2.5 self-start rounded-full bg-primary-subtle py-1 pr-3.5 pl-1 text-small font-medium text-link">
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-caption text-primary-fg">{t.announcement.badge}</span>
            {t.announcement.text}
          </p>
        )}

        <h1 className="max-w-310 text-display-hero-mobile md:text-display-hero-tablet lg:text-display-hero-laptop xl:text-display-hero">
          <span className="sr-only">{SITE.name}: </span>
          <Line at={0}>
          {design}{" "}
          <Tile tone="primary">
            <SparkleStrokeIcon />
          </Tile>{" "}
          {build}
          </Line>{" "}
          <Line at={1}>
          <Tile tone="subtle">
            <ColorPaletteStrokeIcon />
          </Tile>{" "}
          {clear}
          </Line>{" "}
          <Line at={2}>
          {every}{" "}
          <Tile tone="muted">
            <GridFourStrokeIcon />
          </Tile>{" "}
          <span className="text-fg-muted">{screen}</span>
          </Line>
        </h1>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <p className="max-w-150 text-body-lg text-pretty text-fg-muted">{t.lead}</p>
          {(started || components) && (
            <div className="flex flex-wrap gap-3">
              {started && (
                <Button asChild size="lg">
                  <NextLink href={started}>{t.getStarted}</NextLink>
                </Button>
              )}
              {components && (
                <Button asChild size="lg" variant="secondary">
                  <PlatformLink href={components}>{t.browseComponents}</PlatformLink>
                </Button>
              )}
            </div>
          )}
        </div>

        <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {t.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-1 border-b border-line py-6 md:border-b-0">
              <dt className="text-small text-fg-muted">{stat.label}</dt>
              <dd className="text-h1 text-fg"><CountUp>{stat.value}</CountUp></dd>
            </div>
          ))}
        </dl>

        <Stage />
      </div>
    </div>
  );
}
