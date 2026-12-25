import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Cards of different sizes that fit together. One column on a phone, then two, then three, by the space it gets. */
export function BentoGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className="@container w-full">
      <div
        data-slot="bento-grid"
        className={cn("grid auto-rows-[minmax(14rem,auto)] grid-flow-row-dense grid-cols-1 gap-4 @sm:grid-cols-2 @md:grid-cols-3", className)}
        {...props}
      />
    </div>
  );
}

const COLUMNS = { 1: "", 2: "@sm:col-span-2", 3: "@sm:col-span-2 @md:col-span-3" };
const ROWS = { 1: "", 2: "@sm:row-span-2" };

export type BentoCardProps = Omit<ComponentProps<"article">, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** How many columns and rows the card takes, when there is space for them. */
  columns?: 1 | 2 | 3;
  rows?: 1 | 2;
  /** Makes the whole card a link. */
  href?: string;
};

/** One card: a picture or a small demo as its children, with the title and a line of text under it. */
export function BentoCard({ title, description, icon, columns = 1, rows = 1, href, className, children, ...props }: BentoCardProps) {
  return (
    <article
      data-slot="bento-card"
      className={cn(
        "group/bento relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left text-fg transition-shadow",
        href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring hover:shadow-md",
        COLUMNS[columns],
        ROWS[rows],
        className,
      )}
      {...props}
    >
      {children && <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">{children}</div>}
      <div className={cn("flex flex-col gap-1 p-5", children ? "" : "mt-auto")}>
        {icon && <span className="mb-2 text-link [&_svg]:size-6">{icon}</span>}
        <h3 className="text-h6">
          {href ? (
            <a href={href} className="outline-none after:absolute after:inset-0">
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {description && <p className="text-small text-fg-muted">{description}</p>}
      </div>
    </article>
  );
}
