import {
  BellStrokeIcon,
  CalendarStrokeIcon,
  CheckCircleStrokeIcon,
  CheckStrokeIcon,
  CodeStrokeIcon,
  ColorPaletteStrokeIcon,
  CopyStrokeIcon,
  CubeStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  FileStrokeIcon,
  GridFourStrokeIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  InfoStrokeIcon,
  LayoutStrokeIcon,
  MagnifyingStrokeIcon,
  MenuStrokeIcon,
  MoonStrokeIcon,
  PlusStrokeIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  TextAaStrokeIcon,
  UploadStrokeIcon,
  WarningStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Docs blocks for the Foundations pages (Figma `Application / Foundations / …`). Every visual reads a Lite token through
 * a static class map, so the page shows the real value in Light and Dark. Text comes from the MDX (content).
 */

/** A label column (name and value) used by the scale rows. */
function Label({ name, value, className }: { name: string; value: ReactNode; className?: string }) {
  return (
    <div className={cn("flex w-40 shrink-0 flex-col gap-0.5", className)}>
      <code className="font-mono text-caption wrap-break-word text-fg">{name}</code>
      <span className="text-caption text-fg-muted">{value}</span>
    </div>
  );
}

/* ---------- Typography ---------- */

/** Figma `Specimen`: a large "Aa" beside the family, its weights and the alphabet. */
export function Specimen({ family, weights, children }: { family: string; weights: string; children: ReactNode }) {
  return (
    <div className="mt-5 flex flex-col gap-6 rounded-xl border border-line bg-surface p-6 sm:flex-row sm:items-center md:p-8">
      <span aria-hidden="true" className="text-display-section-mobile text-fg md:text-display-section">
        Aa
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-h4 font-semibold text-fg">{family}</p>
        <p className="text-small text-fg-muted">{weights}</p>
        <div className="mt-2 text-body break-all text-fg">{children}</div>
      </div>
    </div>
  );
}

const TYPE = {
  display: "text-display-mobile md:text-display",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4 font-semibold",
  h5: "text-h5 font-semibold",
  h6: "text-h6 font-semibold",
  "body-lg": "text-body-lg",
  body: "text-body",
  small: "text-small",
  caption: "text-caption",
  code: "font-mono text-code",
} as const;

/** Figma `Type scale`: rows of the text styles, each set in its own style. */
export function TypeScale({ children }: { children: ReactNode }) {
  return <div className="mt-5 flex flex-col divide-y divide-line rounded-lg border border-line">{children}</div>;
}

/** One style: its Figma name and size / line height, then a sample in that style. Samples are not headings. */
export function TypeRow({ style, name, size, children }: { style: keyof typeof TYPE; name: string; size: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
      <Label name={name} value={size} />
      <p className={cn("min-w-0 text-fg", TYPE[style])}>{children}</p>
    </div>
  );
}

/* ---------- Layout ---------- */

const SPACE = {
  1: "w-2",
  2: "w-4",
  3: "w-6",
  4: "w-8",
  6: "w-12",
  8: "w-16",
  12: "w-24",
  16: "w-32",
  24: "w-48",
} as const;

/** Figma `Spacing scale`: one row per spacing step. */
export function SpacingScale({ children }: { children: ReactNode }) {
  return <div className="mt-5 flex flex-col gap-3">{children}</div>;
}

/** One step: `space/<step>`, its pixels and a bar drawn at twice the size so small steps stay visible. */
export function SpaceRow({ step }: { step: keyof typeof SPACE }) {
  return (
    <div className="flex items-center gap-6">
      <Label name={`space/${step}`} value={`${step * 4}px`} className="w-28" />
      <span aria-hidden="true" className={cn("h-4 rounded-sm bg-primary", SPACE[step])} />
    </div>
  );
}

/* ---------- Shapes ---------- */

const RADIUS = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

/** Figma `Radius scale`: a row of tiles. */
export function RadiusScale({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">{children}</div>;
}

/** One radius: a 96px tile with that corner, its token and value. */
export function RadiusTile({ radius, value }: { radius: keyof typeof RADIUS; value: string }) {
  return (
    <div className="flex flex-col gap-3">
      <span aria-hidden="true" className={cn("size-24 border border-primary bg-primary-subtle", RADIUS[radius])} />
      <Label name={`radius/${radius}`} value={value} />
    </div>
  );
}

/* ---------- Elevation ---------- */

const LEVEL = {
  line: "",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
} as const;

/** Figma `Levels`: flat with a line, then the three shadows. */
export function Levels({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid grid-cols-2 gap-6 rounded-xl bg-surface p-6 md:grid-cols-4">{children}</div>;
}

export function Level({ level, children }: { level: keyof typeof LEVEL; children: ReactNode }) {
  return (
    <div className={cn("flex h-35 items-end rounded-lg border border-line bg-bg p-4", LEVEL[level])}>
      <span className="text-small font-medium text-fg">{children}</span>
    </div>
  );
}

/* ---------- Materials ---------- */

/**
 * Figma `Materials / Example`: content scrolls under a sticky bar on `material/bar` with the bar blur; the menu on top
 * is solid (`bg` + Elevation/md), as menus are in Lite. Decorative, so it is hidden from assistive tech.
 */
export function MaterialStage({
  brand,
  nav,
  title,
  text,
  menu,
}: {
  brand: string;
  nav: string[];
  title: string;
  text: string;
  menu: string[];
}) {
  return (
    <div aria-hidden="true" className="relative mt-5 h-80 overflow-hidden rounded-xl border border-line bg-bg">
      <div className="flex flex-col gap-4 px-5 pt-20 sm:px-8">
        <div className="grid grid-cols-4 gap-3">
          <span className="h-19 rounded-lg bg-primary" />
          <span className="h-19 rounded-lg bg-success" />
          <span className="h-19 rounded-lg bg-warning" />
          <span className="h-19 rounded-lg bg-info" />
        </div>
        <p className="text-h5 font-semibold text-fg">{title}</p>
        <p className="text-small text-fg-muted">{text}</p>
        <div className="grid grid-cols-2 gap-3">
          <span className="h-15 rounded-lg bg-primary-subtle" />
          <span className="h-15 rounded-lg bg-muted" />
        </div>
      </div>
      <div className="absolute inset-x-0 top-0 flex h-13 items-center gap-6 border-b border-line bg-material-bar px-6 backdrop-blur-bar">
        <span className="text-small font-semibold text-fg">{brand}</span>
        <span className="flex-1" />
        {nav.map((item) => (
          <span key={item} className="hidden text-small text-fg-muted sm:inline">
            {item}
          </span>
        ))}
      </div>
      <div className="absolute top-16 right-6 hidden w-50 flex-col sm:flex gap-0.5 rounded-md border border-line bg-bg p-1 shadow-md">
        {menu.map((item) => (
          <span key={item} className="flex h-9 items-center rounded-sm px-2 text-small text-fg first:bg-muted">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Motion ---------- */

/** Bar length as a share of 300ms. */
const DURATION = { 100: "w-1/6", 150: "w-1/4", 250: "w-5/12", 400: "w-2/3", 600: "w-full" } as const;

/** Figma `Durations`: one row per duration token. */
export function Durations({ children }: { children: ReactNode }) {
  return <div className="mt-5 flex flex-col gap-5">{children}</div>;
}

/** One duration: token, value, what it is for, and a bar whose length follows the time. */
export function Duration({ name, ms, children }: { name: string; ms: keyof typeof DURATION; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex w-56 shrink-0 flex-col gap-0.5">
        <code className="font-mono text-caption wrap-break-word text-fg">
          {name} · {ms}ms
        </code>
        <span className="text-caption text-fg-muted">{children}</span>
      </div>
      <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <span className={cn("block h-full rounded-full bg-primary", DURATION[ms])} />
      </span>
    </div>
  );
}

/* ---------- Iconography ---------- */

const GRID_ICONS = [
  HomeStrokeIcon,
  MagnifyingStrokeIcon,
  BellStrokeIcon,
  CalendarStrokeIcon,
  StarStrokeIcon,
  HeartStrokeIcon,
  FileStrokeIcon,
  UploadStrokeIcon,
  CopyStrokeIcon,
  PlusStrokeIcon,
  CheckStrokeIcon,
  CheckCircleStrokeIcon,
  InfoStrokeIcon,
  WarningStrokeIcon,
  MenuStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  MoonStrokeIcon,
  CodeStrokeIcon,
  ColorPaletteStrokeIcon,
  LayoutStrokeIcon,
  TextAaStrokeIcon,
  SparkleStrokeIcon,
  CubeStrokeIcon,
  GridFourStrokeIcon,
];

/** Figma `Icon grid`: a sample of Lite Icons at 24px on 48px tiles. `label` names the whole sample. */
export function IconGrid({ label }: { label: string }) {
  return (
    <div role="img" aria-label={label} className="mt-5 grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-12">
      {GRID_ICONS.map((Icon, index) => (
        <span key={index} className="flex aspect-square items-center justify-center rounded-md border border-line text-fg">
          <Icon aria-hidden="true" className="size-6" />
        </span>
      ))}
    </div>
  );
}

const ICON_SIZE = {
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
} as const;

/** Figma `Sizes`: the same icon at 16, 20, 24 and 32px with its size under it. */
export function IconSizes() {
  return (
    <div className="mt-5 flex items-end gap-10 rounded-xl border border-line bg-surface px-8 py-10">
      {([16, 20, 24, 32] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <StarStrokeIcon aria-hidden="true" className={cn("text-fg", ICON_SIZE[size])} />
          <span className="text-caption text-fg-muted">{size}px</span>
        </div>
      ))}
    </div>
  );
}
