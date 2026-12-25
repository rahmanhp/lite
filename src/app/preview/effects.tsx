import {
  AnimatedBeamDemo,
  AnimatedListDemo,
  BentoGridDemo,
  BlurFadeDemo,
  BorderBeamDemo,
  ConfettiDemo,
  DeviceMockDemo,
  DotPatternDemo,
  GlobeDemo,
  GradientTextDemo,
  GridPatternDemo,
  MagneticButtonDemo,
  MarqueeDemo,
  OrbitingCirclesDemo,
  ParticlesDemo,
  ProgressiveBlurDemo,
  SpotlightCardDemo,
  TestimonialCardDemo,
  TextMorphDemo,
  TextRevealDemo,
  TextScrambleDemo,
  TextShimmerDemo,
  TiltCardDemo,
  TypewriterDemo,
} from "@/components/docs/live-effects";
import { RippleButton } from "@/components/ui/ripple-button";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { effectsDemo } from "@/content/effects-demo";
import { preview as copy } from "@/content/preview";
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const st = copy.inputStates;
const b = effectsDemo.buttons;

/** Effects and landing: the 26 components of the last wave of new components. */
export function EffectsPreview() {
  return (
    <>
      <PreviewSection id="marquee" title={s.marquee.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <MarqueeDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <MarqueeDemo kind="quotes" />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="bento-grid" title={s.bentoGrid.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <BentoGridDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="text-reveal" title={s.textReveal.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TextRevealDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TextRevealDemo scroll />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="text-shimmer" title={s.textShimmer.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TextShimmerDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="text-scramble" title={s.textScramble.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TextScrambleDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="text-morph" title={s.textMorph.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TextMorphDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="typewriter" title={s.typewriter.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TypewriterDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="gradient-text" title={s.gradientText.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <GradientTextDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="blur-fade" title={s.blurFade.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <BlurFadeDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="animated-list" title={s.animatedList.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <AnimatedListDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="animated-beam" title={s.animatedBeam.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <AnimatedBeamDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="border-beam" title={s.borderBeam.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <BorderBeamDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="spotlight-card" title={s.spotlightCard.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <SpotlightCardDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="tilt-card" title={s.tiltCard.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TiltCardDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="magnetic-button" title={s.magneticButton.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <MagneticButtonDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="ripple-button" title={s.rippleButton.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <RippleButton>{b.order}</RippleButton>
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <RippleButton variant="secondary">{b.more}</RippleButton>
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="shimmer-button" title={s.shimmerButton.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ShimmerButton>{b.shine}</ShimmerButton>
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ShimmerButton variant="secondary">{b.upgrade}</ShimmerButton>
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="dot-pattern" title={s.dotPattern.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <DotPatternDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="grid-pattern" title={s.gridPattern.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <GridPatternDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="particles" title={s.particles.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ParticlesDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="confetti" title={s.confetti.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ConfettiDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="globe" title={s.globe.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <GlobeDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="device-mock" title={s.deviceMock.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <DeviceMockDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <DeviceMockDemo device="browser" />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="progressive-blur" title={s.progressiveBlur.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <ProgressiveBlurDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="testimonial-card" title={s.testimonialCard.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TestimonialCardDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={st.other}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <TestimonialCardDemo large />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="orbiting-circles" title={s.orbitingCircles.title}>
        <PreviewRow label={st.default}>
          <div className="flex w-160 max-w-full flex-col items-start">
            <OrbitingCirclesDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
    </>
  );
}
