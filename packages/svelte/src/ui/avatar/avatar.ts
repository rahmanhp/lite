import { Avatar as AvatarPrimitive } from "bits-ui";
import { cva, type VariantProps } from "class-variance-authority";

/** Figma `Web / Avatar`: Initials (`primary-subtle` + `link`), Image, Icon (`muted`); 24, 32, 40, 56. */
export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-link select-none",
  {
    variants: {
      size: {
        24: "size-6 text-caption-xs [&_svg]:size-3",
        32: "size-8 text-caption font-semibold [&_svg]:size-4",
        40: "size-10 text-caption font-semibold [&_svg]:size-5",
        56: "size-14 text-body font-medium [&_svg]:size-7",
      },
    },
    defaultVariants: { size: 32 },
  },
);

export type AvatarProps = AvatarPrimitive.RootProps & VariantProps<typeof avatarVariants>;
