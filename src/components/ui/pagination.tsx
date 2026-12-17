import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants } from "./button";

/** Figma `Web / Pagination`: Full (numbered pages) or Simple ("Page 2 of 10" with arrows). Name it with `aria-label`. */
export function Pagination(props: ComponentProps<"nav">) {
  return <nav data-slot="pagination" {...props} />;
}

export function PaginationContent({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-wrap items-center gap-1", className)} {...props} />;
}

export function PaginationItem(props: ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

export type PaginationLinkProps = ComponentProps<"a"> & { isActive?: boolean; asChild?: boolean };

/** A 32px page number; the current one gets a `line` border on `bg` and `aria-current="page"`. */
export function PaginationLink({ className, isActive, asChild, ...props }: PaginationLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md border border-transparent text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:border-line aria-[current=page]:bg-bg aria-[current=page]:text-fg",
        className,
      )}
      {...props}
    />
  );
}

/** Previous / Next as small Ghost buttons with a chevron; pass the visible label as children. */
export function PaginationPrevious({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", className)} {...props}>
      <ChevronLeftStrokeIcon aria-hidden="true" />
      {children}
    </a>
  );
}

export function PaginationNext({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", className)} {...props}>
      {children}
      <ChevronRightStrokeIcon aria-hidden="true" />
    </a>
  );
}

export function PaginationEllipsis({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex size-8 items-center justify-center text-small font-semibold text-fg-muted", className)}
      {...props}
    >
      …
    </span>
  );
}
