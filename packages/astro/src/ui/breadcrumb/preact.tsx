/** @jsxImportSource preact */
import { chevronRightStrokeIcon, dotsThreeHorizontalStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

const ChevronRightStrokeIcon = createIcon(chevronRightStrokeIcon);
const DotsThreeHorizontalStrokeIcon = createIcon(dotsThreeHorizontalStrokeIcon);

/** Figma `Web / Breadcrumb`: Full or Collapsed; give it an `aria-label` such as "Breadcrumb". */
export function Breadcrumb(props: ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" {...props} />;
}
export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex flex-wrap items-center gap-1.5 text-small text-fg-muted", className)}
      {...props}
    />
  );
}
export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}
export function BreadcrumbLink({ className, asChild, ...props }: ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp data-slot="breadcrumb-link" className={cn("rounded-sm transition-colors hover:text-fg", className)} {...props} />;
}
/** The current page: `fg`, semibold, `aria-current="page"`. */
export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="breadcrumb-page" aria-current="page" className={cn("font-semibold text-fg", className)} {...props} />;
}
export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">) {
  return (
    <li role="presentation" aria-hidden="true" className={cn("text-fg-subtle [&_svg]:size-3.5", className)} {...props}>
      {children ?? <ChevronRightStrokeIcon />}
    </li>
  );
}
/** Collapsed middle levels; label it (for example "More pages") or wrap it in a menu trigger. */
export function BreadcrumbEllipsis({ className, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn("flex items-center [&_svg]:size-4", className)} {...props}>
      <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
    </span>
  );
}
