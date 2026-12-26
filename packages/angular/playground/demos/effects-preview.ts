import { Component } from "@angular/core";
import { RippleButton } from "@/components/ui/ripple-button";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { effectsDemo } from "@/content/effects-demo";
import { preview as copy } from "@/content/preview";
import { AnimatedBeamDemo } from "./animated-beam-demo";
import { AnimatedListDemo } from "./animated-list-demo";
import { BentoGridDemo } from "./bento-grid-demo";
import { BlurFadeDemo } from "./blur-fade-demo";
import { BorderBeamDemo } from "./border-beam-demo";
import { ConfettiDemo } from "./confetti-demo";
import { GlobeDemo } from "./globe-demo";
import { MarqueeDemo } from "./marquee-demo";
import { OrbitingCirclesDemo } from "./orbiting-circles-demo";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { ProgressiveBlurDemo } from "./progressive-blur-demo";
import { SpotlightCardDemo } from "./spotlight-card-demo";
import { TestimonialCardDemo } from "./testimonial-card-demo";
import { TextMorphDemo } from "./text-morph-demo";
import { TextRevealDemo } from "./text-reveal-demo";
import { TextScrambleDemo } from "./text-scramble-demo";
import { TiltCardDemo } from "./tilt-card-demo";
import { TypewriterDemo } from "./typewriter-demo";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { GradientText } from "@/components/ui/gradient-text";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { DotPattern } from "@/components/ui/dot-pattern";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Particles } from "@/components/ui/particles";
import { DeviceMock } from "@/components/ui/device-mock";
import { Screen } from "./screen";
import { Stage } from "./stage";
import { BIG } from "./shared";
import { effectsDemo as c } from "@/content/effects-demo";

const s = copy.sections;

const st = copy.inputStates;

const b = effectsDemo.buttons;

const SQUARES = [
  [4, 1],
  [9, 0],
  [17, 2],
  [3, 4],
  [12, 5],
  [7, 6],
  [15, 5],
] as const;

@Component({
  selector: "app-effects-preview",
  imports: [
    AnimatedBeamDemo,
    AnimatedListDemo,
    BentoGridDemo,
    BlurFadeDemo,
    BorderBeamDemo,
    ConfettiDemo,
    DeviceMock,
    DotPattern,
    GlobeDemo,
    GradientText,
    GridPattern,
    MagneticButton,
    MarqueeDemo,
    OrbitingCirclesDemo,
    Particles,
    PreviewRow,
    PreviewSection,
    ProgressiveBlurDemo,
    RippleButton,
    Screen,
    ShimmerButton,
    SpotlightCardDemo,
    Stage,
    TestimonialCardDemo,
    TextMorphDemo,
    TextRevealDemo,
    TextScrambleDemo,
    TextShimmer,
    TiltCardDemo,
    TypewriterDemo,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="marquee" [title]="s.marquee.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-marquee-demo></app-marquee-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-marquee-demo kind="quotes"></app-marquee-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="bento-grid" [title]="s.bentoGrid.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-bento-grid-demo></app-bento-grid-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="text-reveal" [title]="s.textReveal.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-text-reveal-demo></app-text-reveal-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-text-reveal-demo scroll></app-text-reveal-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="text-shimmer" [title]="s.textShimmer.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <span liteTextShimmer class="text-body">{{ c.shimmer.short }}</span>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="text-scramble" [title]="s.textScramble.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-text-scramble-demo></app-text-scramble-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="text-morph" [title]="s.textMorph.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-text-morph-demo></app-text-morph-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="typewriter" [title]="s.typewriter.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-typewriter-demo></app-typewriter-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="gradient-text" [title]="s.gradientText.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <p class="{{ BIG }} text-center text-fg">
            {{ c.gradient.before }}<span liteGradientText>{{ c.gradient.word }}</span>
          </p>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="blur-fade" [title]="s.blurFade.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-blur-fade-demo></app-blur-fade-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="animated-list" [title]="s.animatedList.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-animated-list-demo></app-animated-list-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="animated-beam" [title]="s.animatedBeam.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-animated-beam-demo></app-animated-beam-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="border-beam" [title]="s.borderBeam.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-border-beam-demo></app-border-beam-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="spotlight-card" [title]="s.spotlightCard.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-spotlight-card-demo></app-spotlight-card-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="tilt-card" [title]="s.tiltCard.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-tilt-card-demo></app-tilt-card-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="magnetic-button" [title]="s.magneticButton.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <div class="p-8">
            <button liteMagneticButton size="lg">{{ c.buttons.magnetic }}</button>
          </div>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="ripple-button" [title]="s.rippleButton.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <button liteRippleButton>{{ b.order }}</button>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <button liteRippleButton variant="secondary">{{ b.more }}</button>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="shimmer-button" [title]="s.shimmerButton.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <button liteShimmerButton>{{ b.shine }}</button>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <button liteShimmerButton variant="secondary">{{ b.upgrade }}</button>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="dot-pattern" [title]="s.dotPattern.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-stage><div liteDotPattern fade="edges"></div></app-stage>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="grid-pattern" [title]="s.gridPattern.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-stage><svg liteGridPattern [squares]="SQUARES" pulse></svg></app-stage>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="particles" [title]="s.particles.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-stage><canvas liteParticles></canvas></app-stage>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="confetti" [title]="s.confetti.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-confetti-demo></app-confetti-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="globe" [title]="s.globe.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-globe-demo></app-globe-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="device-mock" [title]="s.deviceMock.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <lite-device-mock device="phone"><app-screen small></app-screen></lite-device-mock>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <lite-device-mock device="browser" [url]="c.device.url"><app-screen wide></app-screen></lite-device-mock>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="progressive-blur" [title]="s.progressiveBlur.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-progressive-blur-demo></app-progressive-blur-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="testimonial-card" [title]="s.testimonialCard.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-testimonial-card-demo></app-testimonial-card-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="st.other">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-testimonial-card-demo large></app-testimonial-card-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="orbiting-circles" [title]="s.orbitingCircles.title">
      <app-preview-row [label]="st.default">
        <div class="flex w-160 max-w-full flex-col items-start">
          <app-orbiting-circles-demo></app-orbiting-circles-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
  `,
})
export class EffectsPreview {
  protected readonly s = s;
  protected readonly st = st;
  protected readonly b = b;
  protected readonly BIG = BIG;
  protected readonly SQUARES = SQUARES;
  protected readonly c = c;
}
