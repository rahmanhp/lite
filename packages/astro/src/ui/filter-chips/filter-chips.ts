import { cn } from "@/lib/cn";

export const LABELS = { clear: "Clear all" };
export const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full border px-3 text-small font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    on ? "border-link bg-primary-subtle text-link" : "border-line bg-bg text-fg hover:bg-muted",
  );
export const ICON = "flex overflow-hidden transition-[width,margin] duration-(--duration-spring-snappy) ease-spring-snappy";
export const ICON_SHOWN = "mr-1.5 -ml-0.5 w-4";
