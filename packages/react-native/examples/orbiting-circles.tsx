import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";

<OrbitingCircles role="group" aria-label="What is in Lite" center={<Logo />}>
  <OrbitRing radius={24} duration={16}>
    {icons}
  </OrbitRing>
  <OrbitRing radius={42} duration={30} reverse>
    {logos}
  </OrbitRing>
</OrbitingCircles>
