import {
  ArrowRightStrokeIcon,
  BellStrokeIcon,
  CheckStrokeIcon,
  CodeStrokeIcon,
  ColorPaletteStrokeIcon,
  CubeStrokeIcon,
  GridFourStrokeIcon,
  HeartStrokeIcon,
  InfoStrokeIcon,
  LayoutStrokeIcon,
  LockStrokeIcon,
  MoonStrokeIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  TextAaStrokeIcon,
  WarningStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { PlatformLink } from "@/components/site/platform-link";
import { Badge } from "@/components/ui/badge";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";
import { SITE } from "@/lib/site";

const ICONS = {
  palette: ColorPaletteStrokeIcon,
  cube: CubeStrokeIcon,
  layout: LayoutStrokeIcon,
  sparkle: SparkleStrokeIcon,
  grid: GridFourStrokeIcon,
  code: CodeStrokeIcon,
  bell: BellStrokeIcon,
  star: StarStrokeIcon,
  heart: HeartStrokeIcon,
  check: CheckStrokeIcon,
  lock: LockStrokeIcon,
  text: TextAaStrokeIcon,
  moon: MoonStrokeIcon,
  info: InfoStrokeIcon,
  warning: WarningStrokeIcon,
} as const;

const SITE_LINKS = {
  bug: SITE.feedback.bug,
  ideas: SITE.feedback.ideas,
  questions: SITE.feedback.questions,
  tip: SITE.supportUrl,
  liteFonts: SITE.ecosystem.liteFonts,
  liteIcons: SITE.ecosystem.liteIcons,
  liteLogos: SITE.ecosystem.liteLogos,
  figmaCommunity: SITE.figmaCommunity,
  iconsNpm: SITE.packages.iconsReact,
  kit_web: SITE.figmaKits.web,
  kit_ios: SITE.figmaKits.ios,
  kit_macos: SITE.figmaKits.macos,
  kit_android: SITE.figmaKits.android,
  kit_windows: SITE.figmaKits.windows,
} as const;
type SiteLink = keyof typeof SITE_LINKS;

/** Cards in a grid that follows the width of the page column, not of the window: one, then two from 480px, then `cols` (2 or 3) from 640px. */
export function CardGrid({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) {
  return (
    <div className="@container mt-5">
      <div className={cn("grid gap-4 @min-[30rem]:grid-cols-2", cols === 3 && "@sm:grid-cols-3")}>{children}</div>
    </div>
  );
}

/**
 * A docs card (Figma `Card / …` in docs pages): `surface`, `line` border, radius 16, a 40px icon tile, title, text and
 * an arrow link. `to` is another docs page and shows only once that page exists; `href` is an outside link and shows
 * only when it is set (an outside page that is not live yet is `null`).
 */
export function DocCard({
  icon,
  title,
  to,
  href,
  site,
  link,
  badge,
  badgeTone = "default",
  children,
}: {
  icon: keyof typeof ICONS;
  title: string;
  /** Docs page key, such as `foundations/color`. */
  to?: string;
  /** Outside URL; opens in a new tab. */
  href?: string | null;
  /** A site-wide link from `SITE` (`src/lib/site.ts`), so outside URLs live in one place; `null` there hides the link. */
  site?: SiteLink;
  link?: string;
  /** A status badge on the icon row, such as "Coming soon" (`badgeTone="secondary"`). */
  badge?: string;
  badgeTone?: "default" | "secondary";
  children: ReactNode;
}) {
  const Icon = ICONS[icon];
  const internal = to ? docHref(to) : null;
  const outside = href ?? (site ? SITE_LINKS[site] : null);
  const linkClass = "mt-auto inline-flex items-center gap-1.5 self-start rounded-sm pt-4 text-small font-medium text-link hover:underline";
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-6">
      {/* Figma plugin cards: the status badge sits on the icon's row, at the right. */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-lg border border-line bg-bg text-link">
          <Icon aria-hidden="true" className="size-4.5" />
        </span>
        {badge && <Badge variant={badgeTone}>{badge}</Badge>}
      </div>
      <h3 className="text-body font-semibold text-fg">{title}</h3>
      <div className="text-small text-fg-muted [&_code]:text-caption [&>p]:mt-0 [&>p]:text-small">{children}</div>
      {link && internal && (
        <PlatformLink href={internal} className={linkClass}>
          {link}
          <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
        </PlatformLink>
      )}
      {link && !internal && outside && (
        <a href={outside} target="_blank" rel="noopener" className={linkClass}>
          {link}
          <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
          <span className="sr-only"> {copy.footer.newTab}</span>
        </a>
      )}
    </div>
  );
}
