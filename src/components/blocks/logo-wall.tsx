import {
  AnchorSimpleStrokeIcon,
  CoffeeStrokeIcon,
  FlowerLotusStrokeIcon,
  HexagonStrokeIcon,
  LeafStrokeIcon,
  MountainsStrokeIcon,
  PlanetStrokeIcon,
  WavesStrokeIcon,
} from "@liteds/icons-react";
import { Marquee } from "@/components/ui/marquee";

/** Example content: replace it with your own. Put the real logos here, with the name of the company in their `alt`. */
const content = {
  title: "Teams of every size build with us",
  logos: [
    { name: "Harbor Labs", icon: AnchorSimpleStrokeIcon },
    { name: "Studio Kopi", icon: CoffeeStrokeIcon },
    { name: "Melati", icon: FlowerLotusStrokeIcon },
    { name: "Sixfold", icon: HexagonStrokeIcon },
    { name: "Daun", icon: LeafStrokeIcon },
    { name: "Highland", icon: MountainsStrokeIcon },
    { name: "Orbita", icon: PlanetStrokeIcon },
    { name: "Samudra", icon: WavesStrokeIcon },
  ],
  story: "Read their stories",
  href: "#",
};

/** The companies that trust you, in one quiet row that runs past. */
export function LogoWall() {
  return (
    <section className="flex w-full flex-col items-center gap-8 py-10 text-center">
      <h2 className="text-body font-medium text-balance text-fg-muted">{content.title}</h2>
      <Marquee gap="3rem" duration={36}>
        {content.logos.map(({ name, icon: Icon }) => (
          <span key={name} className="flex h-10 shrink-0 items-center gap-2 text-h5 font-semibold whitespace-nowrap text-fg-muted">
            <Icon aria-hidden="true" className="size-6" />
            {name}
          </span>
        ))}
      </Marquee>
      <a href={content.href} className="text-small font-medium text-link underline-offset-4 hover:underline">
        {content.story}
      </a>
    </section>
  );
}
