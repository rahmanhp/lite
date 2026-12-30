import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Figma `Components / <Category>`: one column on phones, two from 480px and three from 768px. */
export function TileGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn("grid grid-cols-1 gap-3 min-[30rem]:grid-cols-2 md:grid-cols-3", className)}>{children}</ul>;
}

/** A drawing on `surface` over a row with the name and an arrow. The whole tile is the link; `id` lets old links scroll to it. */
export function Tile({ id, name, href, children }: { id?: string; name: string; href: string; children: ReactNode }) {
  return (
    <li id={id} className="scroll-mt-24">
      <NextLink
        href={href}
        prefetch={false}
        className="group block h-full overflow-hidden rounded-lg border border-line bg-bg transition-colors hover:border-line-strong"
      >
        <div inert aria-hidden="true" className="flex h-32 items-center justify-center overflow-hidden bg-surface px-3">
          {children}
        </div>
        <span className="flex items-center justify-between gap-2 border-t border-line px-3 py-2.5">
          <span className="text-small font-medium text-fg">{name}</span>
          <ArrowRightStrokeIcon aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted transition-colors group-hover:text-fg" />
        </span>
      </NextLink>
    </li>
  );
}
