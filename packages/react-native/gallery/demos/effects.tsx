import { BellStrokeIcon, GlobeStrokeIcon, MoonStrokeIcon, PackageStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, type View } from "react-native";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { AnimatedList } from "@/components/ui/animated-list";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { Box, type BoxProps } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Confetti, ConfettiButton } from "@/components/ui/confetti";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Globe } from "@/components/ui/globe";
import { GradientText } from "@/components/ui/gradient-text";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Icon } from "@/components/ui/icon";
import { Marquee } from "@/components/ui/marquee";
import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
import { Particles } from "@/components/ui/particles";
import { useScrollProgress } from "@/components/ui/scroll-progress";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { Text } from "@/components/ui/text";
import { TextMorph } from "@/components/ui/text-morph";
import { TextReveal } from "@/components/ui/text-reveal";
import { TextScramble } from "@/components/ui/text-scramble";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { Typewriter } from "@/components/ui/typewriter";

const Scene = (props: BoxProps) => <Box h={200} radius="card" border align="center" justify="center" style={{ overflow: "hidden" }} {...props} />;
const Name = ({ children }: { children: string }) => (
  <Box px={4} py={2} radius="full" border bg="bg">
    <Text variant="small">{children}</Text>
  </Box>
);
const face = (initials: string) => (
  <Avatar size={40}>
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>
);

function RevealDemo() {
  const { progress, scrollProps } = useScrollProgress();
  return (
    <Box gap={6}>
      <TextReveal variant="h3">Good design is quiet. It helps, and then it gets out of the way.</TextReveal>
      <ScrollView {...scrollProps} style={{ height: 180 }}>
        <Box p={4} pb={40}>
          <TextReveal variant="h5" progress={progress}>
            Every page starts empty. Then come the words, a little space, one color.
          </TextReveal>
        </Box>
      </ScrollView>
    </Box>
  );
}

function ChangingDemo({ kind }: { kind: "scramble" | "morph" }) {
  const texts = kind === "scramble" ? ["Launch in Jakarta", "Doors open at 9:00", "See you on 14 March"] : ["Save", "Saving", "Saved"];
  const [at, setAt] = useState(0);
  const Kind = kind === "scramble" ? TextScramble : TextMorph;
  return (
    <Box gap={4} align="start">
      <Kind variant="h3">{texts[at]!}</Kind>
      <Button size="sm" variant="secondary" onPress={() => setAt((at + 1) % texts.length)}>
        Change the text
      </Button>
    </Box>
  );
}

function BeamDemo() {
  const box = useRef<ComponentRef<typeof View>>(null);
  const files = useRef<ComponentRef<typeof View>>(null);
  const calendar = useRef<ComponentRef<typeof View>>(null);
  const hub = useRef<ComponentRef<typeof View>>(null);
  return (
    <Box ref={box} row h={200} px={2} align="center" justify="between">
      <AnimatedBeam container={box} from={files} to={hub} curve={30} />
      <AnimatedBeam container={box} from={calendar} to={hub} curve={-30} delay={0.6} />
      <Box justify="between" h={160}>
        <Box ref={files}>
          <Name>Files</Name>
        </Box>
        <Box ref={calendar}>
          <Name>Calendar</Name>
        </Box>
      </Box>
      <Box ref={hub}>
        <Name>Lite</Name>
      </Box>
    </Box>
  );
}

function ConfettiDemo() {
  const [fire, setFire] = useState(0);
  return (
    <Box h={320} justify="end" gap={3}>
      <ConfettiButton>Finish the project</ConfettiButton>
      <Button variant="secondary" self="start" onPress={() => setFire(fire + 1)}>
        Celebrate everywhere
      </Button>
      <Confetti fire={fire} />
    </Box>
  );
}

const JAKARTA = [-6.2, 106.8] as const;
const CITIES = [[1.35, 103.8], [35.7, 139.7], [52.5, 13.4], [30.3, -97.7]] as const;
const MARKERS = [JAKARTA, ...CITIES].map((location) => ({ location }));
const ARCS = CITIES.map((to) => ({ from: JAKARTA, to }));

export const effects = {
  marquee: () => (
    <Box gap={4}>
      <Marquee aria-label="Companies that use it">
        {["Studio Kita", "Kopi Pagi", "Langit Labs", "Rumah Buku", "Palma", "Toko Senja"].map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </Marquee>
      <Marquee vertical reverse h={160} gap={3} duration={20}>
        {["Studio Kita", "Kopi Pagi", "Langit Labs", "Rumah Buku"].map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </Marquee>
    </Box>
  ),
  "bento-grid": () => (
    <BentoGrid>
      <BentoCard columns={2} icon={<MoonStrokeIcon />} title="Light and dark" description="Both themes come from the same tokens." />
      <BentoCard icon={<BellStrokeIcon />} title="Tells you first" description="Know about a problem before your customers do." onPress={() => {}}>
        <Badge self="center" variant="warning">Checkout is slow</Badge>
      </BentoCard>
    </BentoGrid>
  ),
  "text-reveal": RevealDemo,
  "text-shimmer": () => (
    <Box gap={3}>
      <TextShimmer>Thinking about it</TextShimmer>
      <TextShimmer variant="h3">Making your site</TextShimmer>
    </Box>
  ),
  "text-scramble": () => <ChangingDemo kind="scramble" />,
  "text-morph": () => <ChangingDemo kind="morph" />,
  typewriter: () => <Typewriter variant="h3" before="Lite is made for " words={["websites.", "phones.", "you."]} />,
  "gradient-text": () => (
    <Box gap={3}>
      <GradientText variant="h2">Design that feels light</GradientText>
      <GradientText variant="h3" tone="warm">
        Warm evening
      </GradientText>
      <GradientText variant="h3" tone="cool" animate>
        Moving colors
      </GradientText>
    </Box>
  ),
  "blur-fade": () => (
    <Box gap={3}>
      {["Choose", "Change", "Ship"].map((name, i) => (
        <BlurFade key={name} delay={i * 80} p={4} border radius="card">
          <Text weight="medium">{name}</Text>
        </BlurFade>
      ))}
    </Box>
  ),
  "animated-list": () => (
    <AnimatedList interval={900} aria-label="New orders">
      {["New order", "Payment received", "New review", "Order sent"].map((name) => (
        <Box key={name} row align="center" gap={3} p={3} border radius="card" bg="bg">
          <Icon as={PackageStrokeIcon} size={20} />
          <Text variant="small">{name}</Text>
        </Box>
      ))}
    </AnimatedList>
  ),
  "animated-beam": BeamDemo,
  "border-beam": () => (
    <Box p={5} gap={1} radius="card" border>
      <Text variant="h5">Pro</Text>
      <Text variant="small" color="fgMuted">
        For teams that ship every week.
      </Text>
      <BorderBeam />
    </Box>
  ),
  "shimmer-button": () => (
    <Box row gap={3}>
      <ShimmerButton>Start for free</ShimmerButton>
      <ShimmerButton variant="secondary">Upgrade</ShimmerButton>
    </Box>
  ),
  "dot-pattern": () => (
    <Scene>
      <DotPattern shine />
      <Text variant="h4">A quiet background</Text>
    </Scene>
  ),
  "grid-pattern": () => (
    <Box gap={4}>
      <Scene>
        <GridPattern pulse squares={[[1, 1], [3, 2], [6, 1], [5, 3]]} />
        <Text variant="h4">A quiet background</Text>
      </Scene>
      <Scene h={120}>
        <GridPattern dashed size={24} fade="bottom" />
      </Scene>
    </Box>
  ),
  particles: () => (
    <Scene>
      <Particles />
      <Text variant="h4">A quiet background</Text>
    </Scene>
  ),
  confetti: ConfettiDemo,
  globe: () => <Globe aria-label="Offices in Jakarta, Singapore, Tokyo, Berlin and Austin, with lines from Jakarta to the others" markers={MARKERS} arcs={ARCS} />,
  "testimonial-card": () => (
    <Box gap={6}>
      <TestimonialCard name="Ayu Pratama" role="Designer, Studio Kita" rating={4} avatar={face("AP")}>
        We changed one color and every page followed. That used to be a week of work.
      </TestimonialCard>
      <TestimonialCard size="lg" name="Citra Lestari" role="Founder, Kopi Pagi" avatar={face("CL")}>
        Our shop looks like it was made by a team of ten. We are two.
      </TestimonialCard>
    </Box>
  ),
  "orbiting-circles": () => (
    <OrbitingCircles center={<Icon as={GlobeStrokeIcon} size={32} />}>
      <OrbitRing radius={22} reverse>
        {["Colors", "Type"].map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </OrbitRing>
      <OrbitRing radius={40}>
        {["Code", "Pictures", "Icons", "Motion"].map((name) => (
          <Name key={name}>{name}</Name>
        ))}
      </OrbitRing>
    </OrbitingCircles>
  ),
};
