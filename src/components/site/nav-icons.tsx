import {
  AtomStrokeIcon,
  BellStrokeIcon,
  ChartBarVerticalStrokeIcon,
  ChartLineStrokeIcon,
  ChatCircleStrokeIcon,
  CheckSquareStrokeIcon,
  ColorPaletteStrokeIcon,
  CompassStrokeIcon,
  CreditCardStrokeIcon,
  CubeStrokeIcon,
  CursorStrokeIcon,
  DeviceMobileStrokeIcon,
  DeviceTabletStrokeIcon,
  FileTextStrokeIcon,
  FolderStrokeIcon,
  GearStrokeIcon,
  GlobeStrokeIcon,
  GridFourStrokeIcon,
  KeyboardStrokeIcon,
  LaptopStrokeIcon,
  LayoutStrokeIcon,
  LightbulbStrokeIcon,
  LockStrokeIcon,
  MegaphoneStrokeIcon,
  NavigationArrowStrokeIcon,
  PlanetStrokeIcon,
  RobotStrokeIcon,
  RocketStrokeIcon,
  ShoppingCartStrokeIcon,
  SparkleStrokeIcon,
  StackTwoStrokeIcon,
  TableStrokeIcon,
  UsersStrokeIcon,
  WandSparkleStrokeIcon,
  WindowStrokeIcon,
  WrenchStrokeIcon,
} from "@liteds/icons-react";
import type { ComponentType, SVGProps } from "react";
import type { PlatformId } from "@/lib/platforms";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** The icons of the sections and of the component and block categories, by slug (Figma `Site / Sidebar`). */
const NAV_ICONS: Record<string, Icon> = {
  "get-started": RocketStrokeIcon,
  language: CompassStrokeIcon,
  practices: LightbulbStrokeIcon,
  foundations: ColorPaletteStrokeIcon,
  components: CubeStrokeIcon,
  blocks: LayoutStrokeIcon,
  tools: WrenchStrokeIcon,
  resources: FolderStrokeIcon,
  ecosystem: PlanetStrokeIcon,
  // Components
  actions: CursorStrokeIcon,
  forms: CheckSquareStrokeIcon,
  inputs: KeyboardStrokeIcon,
  feedback: BellStrokeIcon,
  overlays: StackTwoStrokeIcon,
  navigation: NavigationArrowStrokeIcon,
  "data-and-content": TableStrokeIcon,
  charts: ChartBarVerticalStrokeIcon,
  layout: GridFourStrokeIcon,
  collaboration: UsersStrokeIcon,
  "ai-chat": ChatCircleStrokeIcon,
  "ai-agents-and-media": SparkleStrokeIcon,
  "effects-and-landing": WandSparkleStrokeIcon,
  // Blocks
  authentication: LockStrokeIcon,
  onboarding: RocketStrokeIcon,
  dashboard: LayoutStrokeIcon,
  analytics: ChartLineStrokeIcon,
  "data-and-settings": TableStrokeIcon,
  settings: GearStrokeIcon,
  "screen-states": GridFourStrokeIcon,
  "ai-agents": SparkleStrokeIcon,
  billing: CreditCardStrokeIcon,
  shop: ShoppingCartStrokeIcon,
  content: FileTextStrokeIcon,
  marketing: MegaphoneStrokeIcon,
  "app-patterns": DeviceTabletStrokeIcon,
  adaptive: LaptopStrokeIcon,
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
