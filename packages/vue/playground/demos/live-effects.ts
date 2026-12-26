import { h, type FunctionalComponent } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DeviceMock } from "@/components/ui/device-mock";
import { DotPattern } from "@/components/ui/dot-pattern";
import { GradientText } from "@/components/ui/gradient-text";
import { GridPattern } from "@/components/ui/grid-pattern";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Particles } from "@/components/ui/particles";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { agentDemo } from "@/content/agent-demo";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import Screen from "./Screen.vue";

/** Working demos of the effect and landing page components, for the docs pages and the component preview. */
export const pictures = agentDemo.images.items;

/* eslint-disable-next-line @next/next/no-img-element -- small drawings in the page itself */
export const picture = (i: number, className: string, alt = "") =>
  h("img", { src: pictures[i].src, alt: alt, class: cn("object-cover", className) });

export const BIG = "text-display-section-mobile text-balance sm:text-display-section-tablet";

export const person = (quote: (typeof c.quotes)[number], size: 32 | 40 = 40) =>
  h(Avatar, { size: size }, () => [h(AvatarFallback, {}, () => [quote.initials])]);

export const MagneticButtonDemo = () => h("div", { class: "p-8" }, [h(MagneticButton, { size: "lg" }, () => [c.buttons.magnetic])]);

export const Stage: FunctionalComponent = (_, { slots }) =>
  h("div", { class: "relative flex h-72 w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-bg p-6" }, [
    slots.default?.(),
    h("div", { class: "relative flex max-w-80 flex-col gap-2 text-center" }, [
      h("p", { class: "text-h3 text-fg" }, c.background.title),
      h("p", { class: "text-small text-fg-muted" }, c.background.text),
    ]),
  ]);

export const DotPatternDemo = ({ shine = false }: { shine?: boolean }) =>
  h(Stage, () => h(DotPattern, { shine: shine, fade: shine ? "none" : "edges" }));

export const SQUARES = [
  [4, 1],
  [9, 0],
  [17, 2],
  [3, 4],
  [12, 5],
  [7, 6],
  [15, 5],
] as const;

export const GridPatternDemo = ({ dashed = false }: { dashed?: boolean }) =>
  h(Stage, () => (dashed ? h(GridPattern, { dashed: true, fade: "bottom" }) : h(GridPattern, { squares: SQUARES, pulse: true })));

export const ParticlesDemo = () => h(Stage, () => h(Particles));

export const DeviceMockDemo = ({ device = "phone" }: { device?: "phone" | "tablet" | "laptop" | "browser" }) =>
  h(
    DeviceMock,
    { device: device, url: device === "browser" ? c.device.url : undefined, class: device === "tablet" ? "max-w-80" : undefined },
    () => [h(Screen, { small: device === "phone", wide: device === "laptop" || device === "browser" })],
  );

export const Planet: FunctionalComponent<{ label: string }> = ({ label }, { slots }) =>
  h(
    "span",
    {
      role: "img",
      "aria-label": label,
      class: "flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5",
    },
    slots.default?.(),
  );
Planet.props = ["label"];

export const TextShimmerDemo = ({ large = false }: { large?: boolean }) =>
  large
    ? h(TextShimmer, { as: "p", duration: 3.2, class: "text-display-section-mobile sm:text-display-section-tablet" }, () => [
        c.shimmer.heading,
      ])
    : h(TextShimmer, { class: "text-body" }, () => [c.shimmer.short]);

export const GradientTextDemo = () =>
  h("p", { class: cn(BIG, "text-center text-fg") }, [c.gradient.before, h(GradientText, {}, () => [c.gradient.word])]);

// Declared, so that `<DotPatternDemo shine />` reads as true.
DotPatternDemo.props = { shine: Boolean };
GridPatternDemo.props = { dashed: Boolean };
TextShimmerDemo.props = { large: Boolean };
DeviceMockDemo.props = ["device"];
