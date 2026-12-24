import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Fill class per color role shown on the Visual style and Color pages (static, so Tailwind sees every class). */
const SWATCH = {
  bg: "bg-bg",
  surface: "bg-surface",
  muted: "bg-muted",
  inverse: "bg-inverse",
  fg: "bg-fg",
  "fg-muted": "bg-fg-muted",
  "fg-subtle": "bg-fg-subtle",
  line: "bg-line",
  "line-strong": "bg-line-strong",
  link: "bg-link",
  ring: "bg-ring",
  primary: "bg-primary",
  "primary-hover": "bg-primary-hover",
  "primary-fg": "bg-primary-fg",
  "primary-subtle": "bg-primary-subtle",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  "success-subtle": "bg-success-subtle",
  "warning-subtle": "bg-warning-subtle",
  "danger-subtle": "bg-danger-subtle",
  "info-subtle": "bg-info-subtle",
} as const;

/** Figma docs `Swatches`: four per row (two on phones). */
export function Swatches({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{children}</div>;
}

/** Figma `Swatch / …`: the role's color on top, its name and variable under it. Follows Light and Dark. */
export function Swatch({ name, role }: { name: string; role: keyof typeof SWATCH }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className={cn("h-18 border-b border-line", SWATCH[role])} />
      <div className="flex flex-col gap-0.5 px-3.5 py-3">
        <span className="text-small font-medium text-fg">{name}</span>
        <code className="font-mono text-caption wrap-break-word text-fg-muted">color/{role}</code>
      </div>
    </div>
  );
}

/** Figma docs `Type sample`: Display, H3, Body and Caption in Lite Sans on a `surface` card. Decorative text, so not headings. */
export function TypeSample({ display, heading, body, caption }: { display: string; heading: string; body: string; caption: string }) {
  return (
    <div className="mt-5 flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-8">
      <p className="text-display-mobile text-fg md:text-display">{display}</p>
      <p className="text-h3 font-semibold text-fg">{heading}</p>
      <p className="text-body text-fg">{body}</p>
      <p className="text-caption text-fg-muted">{caption}</p>
    </div>
  );
}

const SHADOW = { sm: "shadow-sm", md: "shadow-md", lg: "shadow-lg" } as const;

/** Figma `Elevation / …`: a `bg` card with the elevation's shadow, its name and where it is used. */
export function ElevationCard({ level, title, children }: { level: keyof typeof SHADOW; title: string; children: ReactNode }) {
  return (
    <div className={cn("flex min-h-30 flex-col gap-1 rounded-lg border border-line bg-bg p-5", SHADOW[level])}>
      <span className="text-small font-medium text-fg">{title}</span>
      <span className="text-caption text-fg-muted">{children}</span>
    </div>
  );
}
