/** @jsxImportSource preact */
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { Avatar as AvatarPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { avatarVariants } from "./avatar";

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
