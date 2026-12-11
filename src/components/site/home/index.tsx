import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-header";
import { BlocksAndTools } from "./blocks-tools";
import { CallToAction } from "./cta";
import { Ecosystem } from "./ecosystem";
import { Foundations } from "./foundations";
import { Hero } from "./hero";
import { News } from "./news";
import { Platforms } from "./platforms";
import { StartHere } from "./start";

/** Figma `Application / Home`: the full home page (every deployment but production until the full release). */
export function HomePage() {
  return (
    <>
      <SiteHeader variant="home" />
      <main id="content">
        <Hero />
        <StartHere />
        <Platforms />
        <Foundations />
        <BlocksAndTools />
        <News />
        <Ecosystem />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
