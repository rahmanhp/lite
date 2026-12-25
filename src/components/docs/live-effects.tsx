"use client";

import {
  BellStrokeIcon,
  CalendarStrokeIcon,
  ChatCircleStrokeIcon,
  CodeStrokeIcon,
  CommandStrokeIcon,
  ConfettiStrokeIcon,
  FolderStrokeIcon,
  ImageStrokeIcon,
  LightningStrokeIcon,
  MoonStrokeIcon,
  PersonStrokeIcon,
  ShieldCheckStrokeIcon,
  ShoppingBagStrokeIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  SunStrokeIcon,
  SwatchesStrokeIcon,
  TextAaStrokeIcon,
  UsersStrokeIcon,
} from "@liteds/icons-react";
import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { AnimatedList } from "@/components/ui/animated-list";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { ConfettiButton } from "@/components/ui/confetti";
import { DeviceMock, type DeviceMockProps } from "@/components/ui/device-mock";
import { DotPattern } from "@/components/ui/dot-pattern";
import { GradientText } from "@/components/ui/gradient-text";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Kbd } from "@/components/ui/kbd";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Marquee } from "@/components/ui/marquee";
import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
import { Particles } from "@/components/ui/particles";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { TextReveal } from "@/components/ui/text-reveal";
import { TextScramble } from "@/components/ui/text-scramble";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { TiltCard } from "@/components/ui/tilt-card";
import { Typewriter } from "@/components/ui/typewriter";
import { agentDemo } from "@/content/agent-demo";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";

/** Working demos of the effect and landing page components, for the docs pages and the component preview. */

const pictures = agentDemo.images.items;
/* eslint-disable-next-line @next/next/no-img-element -- small drawings in the page itself */
const picture = (i: number, className: string, alt = "") => <img src={pictures[i].src} alt={alt} className={cn("object-cover", className)} />;
const BIG = "text-display-section-mobile text-balance sm:text-display-section-tablet";

/** Plays an effect that runs once again, by making it new. */
function Again({ children, className }: { children: ReactNode; className?: string }) {
  const [round, setRound] = useState(0);
  return (
    <div className={cn("flex w-full flex-col items-center gap-8", className)}>
      <div key={round} className="contents">
        {children}
      </div>
      <Button variant="secondary" size="sm" onClick={() => setRound(round + 1)}>
        {c.again}
      </Button>
    </div>
  );
}

const person = (quote: (typeof c.quotes)[number], size: 32 | 40 = 40) => (
  <Avatar size={size}>
    <AvatarFallback>{quote.initials}</AvatarFallback>
  </Avatar>
);

export function MarqueeDemo({ kind = "logos" }: { kind?: "logos" | "quotes" | "vertical" }) {
  if (kind === "logos") {
    const icons = [SwatchesStrokeIcon, SunStrokeIcon, LightningStrokeIcon, FolderStrokeIcon, SparkleStrokeIcon, ShoppingBagStrokeIcon];
    return (
      <Marquee role="group" aria-label={c.marquee.label} gap="3rem" duration={30} className="py-4">
        {c.marquee.companies.map((name, i) => {
          const Icon = icons[i];
          return (
            <span key={name} className="flex shrink-0 items-center gap-2 text-h5 whitespace-nowrap text-fg-muted">
              <Icon aria-hidden="true" className="size-6" />
              {name}
            </span>
          );
        })}
      </Marquee>
    );
  }
  const cards = (list: readonly (typeof c.quotes)[number][], vertical = false) =>
    list.map((quote) => (
      <TestimonialCard key={quote.name} name={quote.name} role={quote.role} avatar={person(quote)} className={vertical ? "w-full" : "w-72 shrink-0"}>
        {quote.text}
      </TestimonialCard>
    ));
  if (kind === "vertical")
    return (
      <div role="group" aria-label={c.marquee.quotesLabel} className="grid h-100 w-full max-w-160 grid-rows-1 gap-4 sm:grid-cols-2">
        <Marquee vertical duration={24}>
          {cards(c.quotes, true)}
        </Marquee>
        <Marquee vertical reverse duration={28} className="max-sm:hidden">
          {cards([...c.quotes].reverse(), true)}
        </Marquee>
      </div>
    );
  return (
    <Marquee role="group" aria-label={c.marquee.quotesLabel} duration={50}>
      {cards(c.quotes)}
    </Marquee>
  );
}

export function BentoGridDemo() {
  const [themes, keyboard, screens, alerts] = c.bento.items;
  return (
    <BentoGrid>
      <BentoCard {...screens} columns={2} href="#layout">
        <DotPattern fade="none" />
        <div className="absolute inset-x-6 top-6">
          <DeviceMock device="browser" url={c.device.url} className="max-w-none">
            {picture(0, "h-28 w-full")}
          </DeviceMock>
        </div>
      </BentoCard>
      <BentoCard {...themes} icon={undefined}>
        <span className="flex items-center gap-3">
          <span className="flex size-14 items-center justify-center rounded-xl border border-line bg-(--liteds-white) text-(--liteds-neutral-950) shadow-md">
            <SunStrokeIcon aria-hidden="true" className="size-6" />
          </span>
          <span className="flex size-14 items-center justify-center rounded-xl border border-(--liteds-neutral-800) bg-(--liteds-neutral-950) text-(--liteds-white) shadow-md">
            <MoonStrokeIcon aria-hidden="true" className="size-6" />
          </span>
        </span>
      </BentoCard>
      <BentoCard {...keyboard}>
        <span className="flex gap-2">
          {c.bento.keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      </BentoCard>
      <BentoCard {...alerts} columns={2}>
        <GridPattern size={32} />
        <Note icon={<BellStrokeIcon />} title={c.bento.notice.title} text={c.bento.notice.text} className="relative w-64" />
      </BentoCard>
    </BentoGrid>
  );
}

export function TextRevealDemo({ scroll = false }: { scroll?: boolean }) {
  const area = useRef<HTMLDivElement>(null);
  if (!scroll)
    return (
      <Again>
        <TextReveal className={cn(BIG, "max-w-140 text-center")}>{c.reveal.title}</TextReveal>
      </Again>
    );
  return (
    <div
      ref={area}
      role="region"
      aria-label={c.reveal.label}
      tabIndex={0}
      className="h-80 w-full max-w-140 overflow-y-auto rounded-lg border border-line bg-bg px-6 text-left focus-visible:-outline-offset-2"
    >
      <p className="flex h-64 items-center justify-center text-small text-fg-muted">{c.reveal.hint}</p>
      <TextReveal by="scroll" target={area} className="text-h2">
        {c.reveal.text}
      </TextReveal>
      <div className="h-56" />
    </div>
  );
}

export function TextScrambleDemo({ hover = false }: { hover?: boolean }) {
  const [step, setStep] = useState(0);
  if (hover)
    return (
      <TextScramble trigger="hover" className="cursor-default font-mono text-body text-fg">
        {c.scrambleHover}
      </TextScramble>
    );
  return (
    <div className="flex flex-col items-center gap-6">
      <TextScramble as="p" className="text-center font-mono text-h3 text-fg">
        {c.scramble[step]}
      </TextScramble>
      <Button variant="secondary" size="sm" onClick={() => setStep((step + 1) % c.scramble.length)}>
        {c.change}
      </Button>
    </div>
  );
}

const TextMorphLoaded = dynamic(() => import("./live-effects-heavy").then((m) => m.TextMorphDemo), { loading: () => <span className="h-26 w-40" /> });
export const TextMorphDemo = (props: { button?: boolean }) => <TextMorphLoaded {...props} />;
const GlobeLoaded = dynamic(() => import("./live-effects-heavy").then((m) => m.GlobeDemo), { ssr: false, loading: () => <span className="aspect-square w-full max-w-100" /> });
export const GlobeDemo = (props: { still?: boolean }) => <GlobeLoaded {...props} />;

export function TypewriterDemo({ once = false }: { once?: boolean }) {
  if (once)
    return (
      <Again>
        <p className="font-mono text-body text-fg">
          <Typewriter words={[...c.typewriter.once]} loop={false} speed={45} />
        </p>
      </Again>
    );
  return (
    <p className={cn(BIG, "text-center text-fg")}>
      {c.typewriter.before}
      <br />
      <Typewriter words={[...c.typewriter.words]} className="text-link" />
    </p>
  );
}

export function BlurFadeDemo() {
  return (
    <Again>
      <div className="grid w-full max-w-160 gap-4 sm:grid-cols-3">
        {c.fade.items.map(({ title, text }, i) => (
          <BlurFade key={title} delay={i * 120}>
            <div className="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-5 text-left">
              <p className="text-h6 text-fg">{title}</p>
              <p className="text-small text-fg-muted">{text}</p>
            </div>
          </BlurFade>
        ))}
      </div>
    </Again>
  );
}

function Note({ icon, title, text, time, className }: { icon: ReactNode; title: string; text: string; time?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-left shadow-sm", className)}>
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-5">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-small font-medium text-fg">{title}</span>
        <span className="truncate text-caption text-fg-muted">{text}</span>
      </span>
      {time && <span className="shrink-0 self-start text-caption text-fg-muted">{time}</span>}
    </div>
  );
}

export function AnimatedListDemo() {
  const icons = [ShoppingBagStrokeIcon, ShieldCheckStrokeIcon, StarStrokeIcon, CalendarStrokeIcon, UsersStrokeIcon];
  return (
    <Again>
      <div className="h-92 w-full max-w-80 overflow-hidden">
        <AnimatedList aria-label={c.list.label} interval={900}>
          {[...c.list.items].reverse().map(({ id, title, text, time }, i) => {
            const Icon = icons[4 - i];
            return <Note key={id} icon={<Icon />} title={title} text={text} time={time} />;
          })}
        </AnimatedList>
      </div>
    </Again>
  );
}

function Knot({ ref, label, large, children }: { ref: RefObject<HTMLDivElement | null>; label: string; large?: boolean; children: ReactNode }) {
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={cn("relative z-10 flex items-center justify-center border border-line bg-bg text-fg shadow-sm", large ? "size-16 rounded-xl text-h5 [&_svg]:size-7" : "size-12 rounded-full [&_svg]:size-5")}
    >
      {children}
    </div>
  );
}

export function AnimatedBeamDemo({ simple = false }: { simple?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [a, b, d, hub, you] = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const { sources, hub: name, target } = c.beam;
  const middle = (
    <Knot ref={hub} label={name} large>
      <SparkleStrokeIcon className="text-link" />
    </Knot>
  );
  const end = (
    <Knot ref={you} label={target}>
      <PersonStrokeIcon />
    </Knot>
  );
  if (simple)
    return (
      <div ref={box} className="relative flex w-full max-w-80 items-center justify-between py-6">
        {middle}
        {end}
        <AnimatedBeam container={box} from={hub} to={you} curve={28} />
        <AnimatedBeam container={box} from={hub} to={you} curve={-28} reverse delay={1} className="text-success" />
      </div>
    );
  return (
    <div ref={box} className="relative flex w-full max-w-120 items-center justify-between">
      <div className="flex flex-col gap-8">
        <Knot ref={a} label={sources[0]}>
          <FolderStrokeIcon />
        </Knot>
        <Knot ref={b} label={sources[1]}>
          <ChatCircleStrokeIcon />
        </Knot>
        <Knot ref={d} label={sources[2]}>
          <CalendarStrokeIcon />
        </Knot>
      </div>
      {middle}
      {end}
      <AnimatedBeam container={box} from={a} to={hub} curve={40} />
      <AnimatedBeam container={box} from={b} to={hub} delay={0.6} />
      <AnimatedBeam container={box} from={d} to={hub} curve={-40} delay={1.2} />
      <AnimatedBeam container={box} from={hub} to={you} delay={0.9} />
    </div>
  );
}

export function BorderBeamDemo({ double = false }: { double?: boolean }) {
  const p = c.borderBeam;
  return (
    <div className="relative flex w-full max-w-72 flex-col gap-4 rounded-xl border border-line bg-bg p-6 text-left text-fg">
      <BorderBeam />
      {double && <BorderBeam offset={3} className="text-info" />}
      <p className="text-h5">{p.title}</p>
      <p className="flex items-baseline gap-1.5">
        <span className="text-h1">{p.price}</span>
        <span className="text-small text-fg-muted">{p.unit}</span>
      </p>
      <p className="text-small text-fg-muted">{p.text}</p>
      <Button>{p.action}</Button>
    </div>
  );
}

export function SpotlightCardDemo() {
  const icons = [LightningStrokeIcon, ShieldCheckStrokeIcon, CodeStrokeIcon];
  return (
    <div className="grid w-full max-w-180 gap-4 sm:grid-cols-3">
      {c.spotlight.map(({ title, text }, i) => {
        const Icon = icons[i];
        return (
          <SpotlightCard key={title} className="text-left">
            <Icon aria-hidden="true" className="size-6 text-link" />
            <div className="flex flex-col gap-1">
              <p className="text-h6">{title}</p>
              <p className="text-small text-fg-muted">{text}</p>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}

export function TiltCardDemo({ max }: { max?: number }) {
  return (
    <TiltCard max={max} className="w-64 text-left">
      {picture(0, "aspect-[4/3] w-full")}
      <div className="flex flex-col p-4">
        <p className="text-h6">{c.tilt.title}</p>
        <p className="text-small text-fg-muted">{c.tilt.text}</p>
      </div>
    </TiltCard>
  );
}

export const MagneticButtonDemo = () => (
  <div className="p-8">
    <MagneticButton size="lg">{c.buttons.magnetic}</MagneticButton>
  </div>
);

export function ConfettiDemo({ wide = false }: { wide?: boolean }) {
  const [done, setDone] = useState(false);
  if (wide)
    return (
      <ConfettiButton variant="secondary" options={{ count: 180, spread: 130 }}>
        {c.buttons.rain}
      </ConfettiButton>
    );
  return (
    <div className="flex flex-col items-center gap-4">
      <ConfettiButton onClick={() => setDone(true)}>
        <ConfettiStrokeIcon aria-hidden="true" />
        {c.buttons.confetti}
      </ConfettiButton>
      <p role="status" className="min-h-5 text-small text-fg-muted">
        {done && c.buttons.done}
      </p>
    </div>
  );
}

const Stage = ({ background, children }: { background: ReactNode; children?: ReactNode }) => (
  <div className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-bg p-6">
    {background}
    <div className="relative flex max-w-80 flex-col gap-2 text-center">
      <p className="text-h3 text-fg">{c.background.title}</p>
      <p className="text-small text-fg-muted">{c.background.text}</p>
      {children}
    </div>
  </div>
);

export const DotPatternDemo = ({ shine = false }: { shine?: boolean }) => <Stage background={<DotPattern shine={shine} fade={shine ? "none" : "edges"} />} />;

const SQUARES = [[4, 1], [9, 0], [17, 2], [3, 4], [12, 5], [7, 6], [15, 5]] as const;
export const GridPatternDemo = ({ dashed = false }: { dashed?: boolean }) => (
  <Stage background={dashed ? <GridPattern dashed fade="bottom" /> : <GridPattern squares={SQUARES} pulse />} />
);

export const ParticlesDemo = () => <Stage background={<Particles />} />;

/** A tiny shop page for the drawn devices. */
function Screen({ small = false, wide = false }: { small?: boolean; wide?: boolean }) {
  const { title, text, stats } = c.device;
  return (
    <div className={cn("flex size-full flex-col gap-3 bg-bg text-left text-fg", small ? "px-4 pt-12 pb-4" : "p-[5%]")}>
      <div>
        <p className={small ? "text-h5" : "text-body font-semibold sm:text-h4"}>{title}</p>
        <p className="text-caption text-fg-muted">{text}</p>
      </div>
      {picture(0, "min-h-0 w-full flex-1 rounded-lg")}
      <dl className={cn("grid-cols-3 gap-2", wide ? "hidden sm:grid" : "grid")}>
        {stats.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col-reverse rounded-md bg-muted p-2">
            <dt className="truncate text-caption-sm text-fg-muted">{label}</dt>
            <dd className="text-caption font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const DeviceMockDemo = ({ device = "phone" }: { device?: DeviceMockProps["device"] }) => (
  <DeviceMock device={device} url={device === "browser" ? c.device.url : undefined} className={device === "tablet" ? "max-w-80" : undefined}>
    <Screen small={device === "phone"} wide={device === "laptop" || device === "browser"} />
  </DeviceMock>
);

export function ProgressiveBlurDemo({ over = "picture" }: { over?: "picture" | "list" }) {
  if (over === "list")
    return (
      <div className="relative w-full max-w-72 overflow-hidden rounded-lg border border-line bg-bg">
        <ul aria-label={c.blur.label} tabIndex={0} className="flex h-64 list-none flex-col overflow-y-auto px-5 pt-3 pb-16 text-left focus-visible:-outline-offset-2">
          {c.blur.items.map((name) => (
            <li key={name} className="py-1.5 text-h4 text-fg">
              {name}
            </li>
          ))}
        </ul>
        <ProgressiveBlur size="5rem" strength={12} />
      </div>
    );
  return (
    <div className="relative w-full max-w-72 overflow-hidden rounded-xl">
      {picture(3, "aspect-[4/5] w-full")}
      <ProgressiveBlur size="50%" strength={20} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/70 to-transparent p-5 pt-16 text-left text-(--liteds-white)">
        <p className="text-h5">{pictures[3].alt}</p>
        <p className="text-small">{c.tilt.text.split(",")[0]}</p>
      </div>
    </div>
  );
}

export function TestimonialCardDemo({ large = false }: { large?: boolean }) {
  const [first, second, third] = c.quotes;
  if (large)
    return (
      <TestimonialCard size="lg" name={first.name} role={first.role} avatar={person(first)}>
        {first.text}
      </TestimonialCard>
    );
  return (
    <div className="grid w-full max-w-160 gap-4 sm:grid-cols-2">
      {[second, third].map((quote) => (
        <TestimonialCard key={quote.name} name={quote.name} role={quote.role} avatar={person(quote)} rating={quote.rating}>
          {quote.text}
        </TestimonialCard>
      ))}
    </div>
  );
}

const Planet = ({ label, children }: { label: string; children: ReactNode }) => (
  <span role="img" aria-label={label} className="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5">
    {children}
  </span>
);

export function OrbitingCirclesDemo() {
  const { inner, outer, label } = c.orbit;
  return (
    <OrbitingCircles
      role="group"
      aria-label={label}
      className="max-w-80"
      center={
        <span className="flex size-16 items-center justify-center rounded-xl bg-primary text-primary-fg shadow-md">
          <CommandStrokeIcon aria-hidden="true" className="size-8" />
        </span>
      }
    >
      <OrbitRing radius={24} duration={16}>
        <Planet label={inner[0]}>
          <SwatchesStrokeIcon />
        </Planet>
        <Planet label={inner[1]}>
          <TextAaStrokeIcon />
        </Planet>
      </OrbitRing>
      <OrbitRing radius={42} duration={30} reverse>
        <Planet label={outer[0]}>
          <CodeStrokeIcon />
        </Planet>
        <Planet label={outer[1]}>
          <ImageStrokeIcon />
        </Planet>
        <Planet label={outer[2]}>
          <StarStrokeIcon />
        </Planet>
        <Planet label={outer[3]}>
          <LightningStrokeIcon />
        </Planet>
      </OrbitRing>
    </OrbitingCircles>
  );
}

export const TextShimmerDemo = ({ large = false }: { large?: boolean }) =>
  large ? (
    <TextShimmer as="p" duration={3.2} className="text-display-section-mobile sm:text-display-section-tablet">
      {c.shimmer.heading}
    </TextShimmer>
  ) : (
    <TextShimmer className="text-body">{c.shimmer.short}</TextShimmer>
  );

export const GradientTextDemo = () => (
  <p className={cn(BIG, "text-center text-fg")}>
    {c.gradient.before} <GradientText>{c.gradient.word}</GradientText>
  </p>
);
