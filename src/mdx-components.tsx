import { ArrowRightIcon, CodeIcon, ColorPaletteIcon, CubeIcon, GridFourIcon, LayoutIcon, SparkleIcon } from "lite-icons-react";
import type { MDXComponents } from "mdx/types";
import NextLink from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { headingId, textOf } from "@/lib/docs";
import { docHref } from "@/lib/docs-nav";

const ICONS = {
  palette: ColorPaletteIcon,
  cube: CubeIcon,
  layout: LayoutIcon,
  sparkle: SparkleIcon,
  grid: GridFourIcon,
  code: CodeIcon,
} as const;

/** A link that leaves the site opens in a new tab and says so to screen readers. */
function A({ href = "", children, className, ...props }: ComponentProps<"a">) {
  const classes = cn("rounded-sm text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-current", className);
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener" className={classes} {...props}>
        {children}
        <span className="sr-only"> {copy.footer.newTab}</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={classes}>
      {children}
    </NextLink>
  );
}

/** Cards in a responsive grid: one column on phones, two on tablets, `cols` (2 or 3) from 768px in the content column. */
export function CardGrid({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) {
  return <div className={cn("mt-5 grid gap-4 sm:grid-cols-2", cols === 3 && "lg:grid-cols-3")}>{children}</div>;
}

/**
 * A docs card (Figma `Card / …` in docs pages): `surface`, `line` border, radius 16, a 40px icon tile, title, text and
 * an arrow link to another docs page. The link only shows once that page exists.
 */
export function DocCard({
  icon,
  title,
  to,
  link,
  children,
}: {
  icon: keyof typeof ICONS;
  title: string;
  /** Docs page key, such as `foundations/overview`. */
  to?: string;
  link?: string;
  children: ReactNode;
}) {
  const Icon = ICONS[icon];
  const href = to ? docHref(to) : null;
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-6">
      <span className="mb-2.5 flex size-10 items-center justify-center rounded-lg border border-line bg-bg text-link">
        <Icon aria-hidden="true" className="size-4.5" />
      </span>
      <h3 className="text-body font-semibold text-fg">{title}</h3>
      <div className="text-small text-fg-muted [&>p]:mt-0">{children}</div>
      {href && link && (
        <NextLink href={href} className="mt-auto inline-flex items-center gap-1.5 self-start rounded-sm pt-4 text-small font-medium text-link hover:underline">
          {link}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </NextLink>
      )}
    </div>
  );
}

/** Typography of docs pages (Figma Application docs frames), applied to the Markdown in every MDX file. */
const components: MDXComponents = {
  h2: ({ children, className, ...props }) => (
    <h2
      id={headingId(textOf(children))}
      className={cn("mt-12 scroll-mt-24 border-t border-line pt-8 text-h2 text-fg first:mt-0", className)}
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ className, ...props }) => <h3 className={cn("mt-8 text-h4 text-fg", className)} {...props} />,
  p: ({ className, ...props }) => <p className={cn("mt-5 text-body text-fg-muted", className)} {...props} />,
  ul: ({ className, ...props }) => <ul className={cn("mt-5 flex flex-col gap-2.5", className)} {...props} />,
  ol: ({ className, ...props }) => (
    <ol className={cn("mt-5 flex list-decimal flex-col gap-2.5 pl-5 text-body text-fg marker:text-fg-muted", className)} {...props} />
  ),
  li: ({ className, ...props }) => (
    <li
      className={cn(
        "text-body text-fg [ul>&]:relative [ul>&]:pl-4.5 [ul>&]:before:absolute [ul>&]:before:top-[0.6em] [ul>&]:before:left-0 [ul>&]:before:size-1.5 [ul>&]:before:rounded-full [ul>&]:before:bg-primary",
        className,
      )}
      {...props}
    />
  ),
  a: A,
  strong: ({ className, ...props }) => <strong className={cn("font-semibold text-fg", className)} {...props} />,
  code: ({ className, ...props }) => (
    <code className={cn("rounded-sm bg-muted px-1 py-0.5 font-mono text-code text-fg", className)} {...props} />
  ),
  pre: ({ className, ...props }) => (
    <pre
      className={cn("mt-5 overflow-x-auto rounded-md border border-line bg-surface p-4 font-mono text-code text-fg [&>code]:bg-transparent [&>code]:p-0", className)}
      {...props}
    />
  ),
  table: ({ className, ...props }) => (
    <div className="mt-5 overflow-x-auto rounded-lg border border-line">
      <table className={cn("w-full border-collapse text-left text-small", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }) => (
    <th className={cn("bg-surface px-4 py-3 text-caption font-medium whitespace-nowrap text-fg-muted", className)} {...props} />
  ),
  td: ({ className, ...props }) => <td className={cn("border-t border-line px-4 py-3 text-fg-muted first:text-fg", className)} {...props} />,
  CardGrid,
  DocCard,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
