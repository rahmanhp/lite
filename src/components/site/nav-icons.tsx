import {
  AtomStrokeIcon,
  ColorPaletteStrokeIcon,
  CompassStrokeIcon,
  CubeStrokeIcon,
  DeviceMobileStrokeIcon,
  DownloadStrokeIcon,
  FileTextStrokeIcon,
  FolderStrokeIcon,
  GlobeStrokeIcon,
  LaptopStrokeIcon,
  LayoutStrokeIcon,
  LifebuoyStrokeIcon,
  LightbulbStrokeIcon,
  PlanetStrokeIcon,
  RobotStrokeIcon,
  RocketStrokeIcon,
  WindowStrokeIcon,
  WrenchStrokeIcon,
} from "@liteds/icons-react";
import type { ComponentType, SVGProps } from "react";
import type { PlatformId } from "@/lib/platforms";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** The icons of the sections, by slug (Figma `Site / Sidebar`). */
const NAV_ICONS: Record<string, Icon> = {
  "get-started": RocketStrokeIcon,
  language: CompassStrokeIcon,
  practices: LightbulbStrokeIcon,
  foundations: ColorPaletteStrokeIcon,
  setup: DownloadStrokeIcon,
  components: CubeStrokeIcon,
  blocks: LayoutStrokeIcon,
  tools: WrenchStrokeIcon,
  resources: FolderStrokeIcon,
  support: LifebuoyStrokeIcon,
  legal: FileTextStrokeIcon,
  ecosystem: PlanetStrokeIcon,
};

const PLATFORM_ICONS: Record<PlatformId, Icon> = {
  web: GlobeStrokeIcon,
  ios: DeviceMobileStrokeIcon,
  macos: LaptopStrokeIcon,
  android: RobotStrokeIcon,
  windows: WindowStrokeIcon,
  "react-native": AtomStrokeIcon,
};

/** Nothing for a slug without an icon, such as a page inside a section. */
export function NavIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = NAV_ICONS[slug];
  return Icon ? <Icon aria-hidden="true" className={className} /> : null;
}

export function PlatformIcon({ platform, className }: { platform: PlatformId; className?: string }) {
  const Icon = PLATFORM_ICONS[platform];
  return <Icon aria-hidden="true" className={className} />;
}
