import type { LiteIcon, LiteIconProps } from "@liteds/icons-react-native";
import { colorOf, useColors, type Color } from "@/lib/theme";

export type IconProps = Omit<LiteIconProps, "color"> & { as: LiteIcon; color?: Color };

/** An icon in a Lite color that follows Light and Dark: `<Icon as={BellStrokeIcon} size={20} color="fgMuted" />`. */
export function Icon({ as: Glyph, color = "fg", size = 20, ...props }: IconProps) {
  return <Glyph size={size} color={colorOf(useColors(), color)} {...props} />;
}
Icon.displayName = "Icon";
