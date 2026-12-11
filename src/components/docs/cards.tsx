import {
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  CodeIcon,
  ColorPaletteIcon,
  CubeIcon,
  GridFourIcon,
  HeartIcon,
  InfoIcon,
  LayoutIcon,
  LockIcon,
  MoonIcon,
  SparkleIcon,
  StarIcon,
  TextAaIcon,
  WarningIcon,
} from "lite-icons-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { docHref } from "@/lib/docs-nav";

const ICONS = {
  palette: ColorPaletteIcon,
  cube: CubeIcon,
  layout: LayoutIcon,
  sparkle: SparkleIcon,
  grid: GridFourIcon,
  code: CodeIcon,
  bell: BellIcon,
  star: StarIcon,
  heart: HeartIcon,
  check: CheckIcon,
  lock: LockIcon,
  text: TextAaIcon,
  moon: MoonIcon,
  info: InfoIcon,
  warning: WarningIcon,
} as const;

/** Cards in a responsive grid: one column on phones, two from 640px, `cols` (2 or 3) from 1024px in the content column. */
export function CardGrid({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) {
  return <div className={cn("mt-5 grid gap-4 sm:grid-cols-2", cols === 3 && "lg:grid-cols-3")}>{children}</div>;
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
  link,
  children,
}: {
  icon: keyof typeof ICONS;
  title: string;
  /** Docs page key, such as `foundations/overview`. */
  to?: string;
  /** Outside URL; opens in a new tab. */
  href?: string | null;
  link?: string;
  children: ReactNode;
}) {
  const Icon = ICONS[icon];
  const internal = to ? docHref(to) : null;
  const linkClass = "mt-auto inline-flex items-center gap-1.5 self-start rounded-sm pt-4 text-small font-medium text-link hover:underline";
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-6">
      <span className="mb-2.5 flex size-10 items-center justify-center rounded-lg border border-line bg-bg text-link">
        <Icon aria-hidden="true" className="size-4.5" />
      </span>
      <h3 className="text-body font-semibold text-fg">{title}</h3>
      <div className="text-small text-fg-muted [&_code]:text-caption [&>p]:mt-0 [&>p]:text-small">{children}</div>
      {link && internal && (
        <NextLink href={internal} className={linkClass}>
          {link}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </NextLink>
      )}
      {link && !internal && href && (
        <a href={href} target="_blank" rel="noopener" className={linkClass}>
          {link}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
          <span className="sr-only"> {copy.footer.newTab}</span>
        </a>
      )}
    </div>
  );
}
