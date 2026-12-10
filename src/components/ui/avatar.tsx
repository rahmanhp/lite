"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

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

export type AvatarProps = ComponentProps<typeof AvatarPrimitive.Root> & VariantProps<typeof avatarVariants>;

export function Avatar({ className, size, ...props }: AvatarProps) {
  return <AvatarPrimitive.Root data-slot="avatar" className={cn(avatarVariants({ size }), className)} {...props} />;
}

/** Needs an `alt` (the person's name), or `alt=""` when the name is written next to it. */
export function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("size-full object-cover", className)} {...props} />;
}

/** Initials, or an icon (`muted` background) while the image loads or when there is none. */
export function AvatarFallback({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center has-[svg]:bg-muted has-[svg]:text-fg-muted", className)}
      {...props}
    />
  );
}

/** Figma `Web / Avatar Group`: overlapping by 8px, each with a 2px `bg` ring. */
export function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex -space-x-2 [&>*]:ring-2 [&>*]:ring-bg", className)}
      {...props}
    />
  );
}

/** The "+3" bubble at the end of a group. */
export function AvatarGroupCount({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-group-count"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-caption font-semibold text-fg-muted",
        className,
      )}
      {...props}
    />
  );
}
