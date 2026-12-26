import { Children, createContext, isValidElement, useContext, useState, type ReactNode } from "react";
import { Image, type ImageProps } from "react-native";
import { content } from "@/lib/content";
import { useColors, type FontWeight, type TextVariant } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

const SIZES: Record<number, { variant: TextVariant; weight: FontWeight; icon: number }> = {
  20: { variant: "captionSm", weight: "medium", icon: 12 },
  24: { variant: "captionSm", weight: "medium", icon: 12 },
  32: { variant: "caption", weight: "semibold", icon: 16 },
  40: { variant: "caption", weight: "semibold", icon: 20 },
  56: { variant: "body", weight: "medium", icon: 28 },
};
export type AvatarSize = 20 | 24 | 32 | 40 | 56;
const AvatarContext = createContext<{ size: AvatarSize; loaded: boolean; setLoaded: (loaded: boolean) => void } | null>(null);

export type AvatarProps = Omit<BoxProps, "size"> & { size?: AvatarSize };

/** A person or a thing, as a picture, initials or an icon. */
export function Avatar({ size = 32, style, ...props }: AvatarProps) {
  const [loaded, setLoaded] = useState(false);
  return (
    <AvatarContext.Provider value={{ size, loaded, setLoaded }}>
      <Box align="center" justify="center" size={size} shrink={false} radius="full" bg="primarySubtle" style={[{ overflow: "hidden" }, style]} {...props} />
    </AvatarContext.Provider>
  );
}

function useAvatar() {
  const avatar = useContext(AvatarContext);
  if (!avatar) throw new Error("The parts of an avatar must be used inside <Avatar>.");
  return avatar;
}

/** Needs an `alt` (the name of the person), or `alt=""` when the name is written next to it. */
export function AvatarImage({ src, alt, source, style, ...props }: Omit<ImageProps, "src"> & { src?: string; alt: string }) {
  const { setLoaded } = useAvatar();
  if (!src && !source) return null;
  return (
    <Image
      source={source ?? { uri: src }}
      alt={alt}
      accessible={alt !== ""}
      aria-hidden={alt === "" || undefined}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(false)}
      style={[{ position: "absolute", width: "100%", height: "100%" }, style]}
      {...props}
    />
  );
}

/** Initials, or an icon, while the image loads or when there is none. */
export function AvatarFallback({ children, ...props }: BoxProps & { children: ReactNode }) {
  const { size, loaded } = useAvatar();
  const colors = useColors();
  const { icon, ...text } = SIZES[size]!;
  const words = Children.toArray(children).every((child) => !isValidElement(child));
  if (loaded) return null;
  return (
    <Box align="center" justify="center" w="100%" h="100%" bg={words ? undefined : "muted"} {...props}>
      {content(children, { ...text, iconSize: icon, allowFontScaling: false }, words ? colors.link : colors.fgMuted)}
    </Box>
  );
}

/** Avatars that lie over each other a little. */
export function AvatarGroup({ children, ...props }: BoxProps) {
  return (
    <Box row align="center" {...props}>
      {Children.map(children, (child, i) => (
        <Box p={0.5} radius="full" bg="bg" ml={i ? -2.5 : 0}>
          {child}
        </Box>
      ))}
    </Box>
  );
}

/** The "+3" at the end of a group. */
export function AvatarGroupCount({ children, size = 32, ...props }: Omit<BoxProps, "size"> & { size?: AvatarSize }) {
  const colors = useColors();
  return (
    <Box align="center" justify="center" size={size} radius="full" bg="muted" {...props}>
      {content(children, { variant: "caption", weight: "semibold", allowFontScaling: false }, colors.fgMuted)}
    </Box>
  );
}
