import { BlurFade } from "@/components/ui/blur-fade";

{features.map((feature, i) => (
  <BlurFade key={feature.title} delay={i * 80}>
    <FeatureCard {...feature} />
  </BlurFade>
))}
