import {
  ArrowRightStrokeIcon,
  CodeStrokeIcon,
  CommandStrokeIcon,
  ConfettiStrokeIcon,
  CursorSolidIcon,
  FolderStrokeIcon,
  ImageStrokeIcon,
  LightningStrokeIcon,
  PersonStrokeIcon,
  ShoppingBagStrokeIcon,
  SparkleStrokeIcon,
  StarSolidIcon,
  StarStrokeIcon,
  SwatchesStrokeIcon,
} from "@liteds/icons-react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { DeviceMock } from "@/components/ui/device-mock";
import { DotPattern } from "@/components/ui/dot-pattern";
import { GradientText } from "@/components/ui/gradient-text";
import { GridPattern } from "@/components/ui/grid-pattern";
import { agentDemo } from "@/content/agent-demo";
import { catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { Tiny } from "./parts";

const c = catalog.web.effects;
const card = "rounded-md border border-line bg-bg";
const pictures = agentDemo.images.items;
/* eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself */
const picture = (i: number, className: string) => <img src={pictures[i].src} alt="" className={cn("object-cover", className)} />;
const button = "relative inline-flex h-7 items-center gap-1.5 overflow-hidden rounded-md bg-primary px-3 text-caption font-medium text-primary-fg";
const Mouse = ({ className }: { className?: string }) => <CursorSolidIcon aria-hidden="true" className={cn("absolute size-4 text-fg", className)} />;
const lines = (...widths: string[]) => widths.map((width, i) => <span key={i} className={cn("h-1 rounded-full bg-muted", width)} />);

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const round = (Part: Icon, className?: string) => (
  <span className={cn("flex size-6 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm", className)}>
    <Part aria-hidden="true" className="size-3" />
  </span>
);

/** A piece of a page with a background, at tile size. */
const Backdrop = ({ children }: { children: ReactNode }) => (
  <span className={cn(card, "relative flex h-20 w-full max-w-44 flex-col items-center justify-center gap-1.5 overflow-hidden")}>
    {children}
    <span className="relative text-small font-semibold text-fg">{c.background}</span>
    <span className="relative flex w-full flex-col items-center gap-1">{lines("w-16")}</span>
  </span>
);

/** Tiles of the effect and landing page components, drawn at tile size. They stand still, like every tile. */
export const WEB_EFFECTS_PREVIEWS: Record<string, ReactNode> = {
  "web/marquee": (
    <span className="flex w-full max-w-48 gap-4 overflow-hidden mask-x-from-70% mask-x-to-100%">
      <span className="flex shrink-0 -translate-x-6 gap-4">
        {c.marquee.map((name) => (
          <span key={name} className="flex items-center gap-1 text-caption font-medium whitespace-nowrap text-fg-muted">
            <SparkleStrokeIcon aria-hidden="true" className="size-3.5" />
            {name}
          </span>
        ))}
      </span>
    </span>
  ),
  "web/bento-grid": (
    <span className="grid h-20 w-full max-w-44 grid-cols-3 grid-rows-2 gap-1.5">
      <span className={cn(card, "col-span-2 overflow-hidden")}>{picture(0, "size-full")}</span>
      <span className={cn(card, "flex items-end p-1.5")}>
        <Tiny>{c.bento[0]}</Tiny>
      </span>
      <span className={cn(card, "flex items-end p-1.5")}>
        <Tiny>{c.bento[1]}</Tiny>
      </span>
      <span className={cn(card, "col-span-2 flex items-end p-1.5")}>
        <Tiny>{c.bento[2]}</Tiny>
      </span>
    </span>
  ),
  "web/text-reveal": (
    <span className="text-body font-semibold text-fg">
      {c.reveal.on} <span className="opacity-25">{c.reveal.off}</span>
    </span>
  ),
  "web/text-shimmer": <span className="bg-shimmer bg-position-[40%_0] text-body font-medium">{c.shimmer}</span>,
  "web/text-scramble": (
    <span className="font-mono text-small text-fg">
      {c.scramble[0]}
      <span className="text-fg-muted">{c.scramble[1]}</span>
    </span>
  ),
  "web/text-morph": (
    <span className="flex items-center gap-2 text-body font-semibold text-fg">
      {c.morph[0]}
      <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
      {c.morph[1]}
    </span>
  ),
  "web/typewriter": (
    <span className="flex items-center gap-0.5 text-body font-semibold text-fg">
      {c.type}
      <span className="h-5 w-0.5 bg-link" />
    </span>
  ),
  "web/gradient-text": <GradientText className="text-h2">{c.gradient}</GradientText>,
  "web/blur-fade": (
    <span className="flex gap-1.5">
      {["", "opacity-60 blur-[1px] translate-y-0.5", "opacity-30 blur-[2px] translate-y-1"].map((state) => (
        <span key={state} className={cn(card, "flex h-14 w-12 flex-col justify-end gap-1 border-line-strong p-1.5", state)}>
          <span className="h-1 w-6 rounded-full bg-fg" />
          {lines("w-8", "w-5")}
        </span>
      ))}
    </span>
  ),
  "web/animated-list": (
    <span className="flex w-full max-w-36 flex-col gap-1">
      {c.notes.map((note, i) => (
        <span key={note} className={cn(card, "flex items-center gap-1.5 p-1 shadow-sm", i === 0 && "mx-2 opacity-60")}>
          <span className="flex size-4 items-center justify-center rounded-sm bg-primary-subtle text-link">
            <ShoppingBagStrokeIcon aria-hidden="true" className="size-2.5" />
          </span>
          <Tiny>{note}</Tiny>
        </span>
      ))}
    </span>
  ),
  "web/animated-beam": (
    <span className="relative flex w-full max-w-40 items-center justify-between">
      <svg aria-hidden="true" viewBox="0 0 160 72" fill="none" strokeWidth={1.5} className="absolute inset-0 size-full">
        <path d="M12 12Q50 12 80 36M12 60Q50 60 80 36M80 36H148" className="stroke-line-strong" />
        <path d="M30 13Q52 17 66 26M104 36H128" className="stroke-link" strokeWidth={2} />
      </svg>
      <span className="relative flex flex-col gap-6">
        {round(FolderStrokeIcon)}
        {round(ImageStrokeIcon)}
      </span>
      {round(SparkleStrokeIcon, "relative size-9 rounded-lg text-link [&_svg]:size-4.5")}
      {round(PersonStrokeIcon, "relative")}
    </span>
  ),
  "web/border-beam": (
    <span className={cn(card, "relative flex w-28 flex-col gap-1.5 p-2.5")}>
      <span
        className="absolute -inset-px rounded-[inherit] p-px text-link"
        style={{ backgroundImage: "conic-gradient(from 60deg, transparent 65%, currentColor)", mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)" }}
      />
      <Tiny className="font-medium">{c.plan.name}</Tiny>
      <span className="text-body font-semibold text-fg">{c.plan.price}</span>
      <span className="h-3 rounded-sm bg-primary" />
    </span>
  ),
  "web/spotlight-card": (
    <span
      className={cn(card, "relative flex h-18 w-32 flex-col justify-end gap-1 p-2.5")}
      style={{ backgroundImage: "radial-gradient(circle at 70% 30%, color-mix(in srgb, var(--color-link) 28%, transparent), transparent 65%)" }}
    >
      <LightningStrokeIcon aria-hidden="true" className="size-3.5 text-link" />
      <Tiny className="font-medium">{c.card}</Tiny>
      {lines("w-20 bg-line")}
      <Mouse className="top-4 right-8" />
    </span>
  ),
  "web/tilt-card": (
    <span className="relative perspective-near">
      <span className={cn(card, "flex w-24 rotate-x-[14deg] -rotate-y-[22deg] flex-col overflow-hidden shadow-lg")}>
        {picture(0, "h-12 w-full")}
        <Tiny className="p-1.5 font-medium">{c.tilt}</Tiny>
      </span>
    </span>
  ),
  "web/magnetic-button": (
    <span className="relative p-3">
      <span className="absolute inset-3 rounded-md border border-dashed border-line-strong" />
      <span className={cn(button, "translate-x-1.5 translate-y-1.5")}>{c.buttons.magnetic}</span>
      <Mouse className="-right-1 -bottom-1" />
    </span>
  ),
  "web/ripple-button": (
    <span className={cn(button, "relative")}>
      <span className="absolute -top-3 left-6 size-14 rounded-full bg-current opacity-20" />
      <span className="absolute top-0.5 left-9.5 size-7 rounded-full bg-current opacity-20" />
      {c.buttons.ripple}
    </span>
  ),
  "web/shimmer-button": (
    <span className={button}>
      <span className="absolute inset-y-0 left-6 w-12 bg-linear-100 from-transparent via-current/45 to-transparent" />
      {c.buttons.shimmer}
    </span>
  ),
  "web/dot-pattern": (
    <Backdrop>
      <DotPattern gap={9} size={1.5} />
    </Backdrop>
  ),
  "web/grid-pattern": (
    <Backdrop>
      <GridPattern size={16} squares={[[2, 1], [8, 3], [7, 0]]} />
    </Backdrop>
  ),
  "web/particles": (
    <Backdrop>
      <svg aria-hidden="true" viewBox="0 0 176 80" className="absolute inset-0 size-full fill-link">
        {[[14, 18, 1.5], [30, 58, 1], [44, 12, 1], [58, 66, 1.5], [20, 38, 1], [104, 10, 1], [122, 62, 1.5], [138, 24, 1], [152, 52, 1.5], [164, 14, 1], [90, 72, 1], [40, 34, 0.8], [148, 36, 0.8], [116, 30, 0.8]].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={0.4 + r / 3} />
        ))}
      </svg>
    </Backdrop>
  ),
  "web/confetti": (
    <span className="relative flex h-20 w-32 items-end justify-center">
      <svg aria-hidden="true" viewBox="0 0 128 48" className="absolute inset-x-0 top-0">
        {[["blue-500", 20, 20, 20], ["cyan-400", 40, 8, 60], ["amber-400", 58, 22, 10], ["red-500", 74, 6, 40], ["green-500", 90, 20, 75], ["blue-500", 108, 12, 30], ["amber-400", 30, 36, 80], ["cyan-400", 98, 38, 15]].map(([color, x, y, turn]) => (
          <rect key={`${x}`} x={x} y={y} width={4} height={7} rx={0.5} transform={`rotate(${turn} ${x} ${y})`} fill={`var(--liteds-${color})`} />
        ))}
      </svg>
      <span className={button}>
        <ConfettiStrokeIcon aria-hidden="true" className="size-3.5" />
        {c.buttons.confetti}
      </span>
    </span>
  ),
  "web/globe": (
    <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className="size-22">
      <circle cx={48} cy={48} r={44} className="fill-bg stroke-line-strong" />
      <g className="stroke-line-strong" strokeDasharray="1 3" strokeLinecap="round" strokeWidth={1.25}>
        <ellipse cx={48} cy={48} rx={17} ry={44} />
        <ellipse cx={48} cy={48} rx={34} ry={44} />
        <path d="M4 48h88M10 27h76M10 69h76" />
      </g>
      <path d="M64 60Q44 14 27 34" className="stroke-link" strokeWidth={1.5} />
      <circle cx={64} cy={60} r={4} className="fill-link" />
      <circle cx={27} cy={34} r={3} className="fill-link" />
    </svg>
  ),
  "web/device-mock": (
    <span className="flex h-24 items-end gap-2">
      <DeviceMock className="w-11">{picture(0, "size-full")}</DeviceMock>
      <span className={cn(card, "flex w-24 flex-col overflow-hidden shadow-md")}>
        <span className="flex h-3 items-center gap-0.5 border-b border-line bg-surface px-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1 rounded-full bg-line-strong" />
          ))}
        </span>
        {picture(1, "h-13 w-full")}
      </span>
    </span>
  ),
  "web/progressive-blur": (
    <span className="relative flex size-22 overflow-hidden rounded-md">
      {picture(0, "size-full")}
      <span className="absolute inset-x-0 bottom-0 h-1/2 mask-t-from-50% backdrop-blur-[4px]" />
      <span className="absolute inset-x-0 bottom-0 h-1/4 mask-t-from-50% backdrop-blur-[8px]" />
    </span>
  ),
  "web/testimonial-card": (
    <span className={cn(card, "flex w-full max-w-40 flex-col gap-2 p-2.5")}>
      <span className="flex gap-0.5 text-warning">
        {[0, 1, 2, 3, 4].map((i) => (
          <StarSolidIcon key={i} aria-hidden="true" className="size-2.5" />
        ))}
      </span>
      <span className="text-caption-xs text-fg">{c.quote.text}</span>
      <span className="flex items-center gap-1.5">
        <span className="size-4 rounded-full bg-primary-subtle" />
        <Tiny className="text-fg-muted">{c.quote.name}</Tiny>
      </span>
    </span>
  ),
  "web/orbiting-circles": (
    <span className="relative flex size-24 items-center justify-center">
      <span className="absolute inset-2.5 rounded-full border border-line-strong" />
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-fg">
        <CommandStrokeIcon aria-hidden="true" className="size-4" />
      </span>
      {round(CodeStrokeIcon, "absolute -top-0.5 left-9")}
      {round(SwatchesStrokeIcon, "absolute bottom-3 left-1")}
      {round(StarStrokeIcon, "absolute right-1 bottom-3")}
    </span>
  ),
};
