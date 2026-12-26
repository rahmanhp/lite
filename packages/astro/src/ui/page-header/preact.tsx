/** @jsxImportSource preact */
import { arrowLeftStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { Slot } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

const ArrowLeftStrokeIcon = createIcon(arrowLeftStrokeIcon);

export type PageHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  title: Content;
  /** One or two sentences under the title. */
  description?: Content;
  /** Above the title: a Breadcrumb or a PageHeaderBack. */
  nav?: Content;
  /** Before the title: an Avatar or an icon, 40px. */
  media?: Content;
  /** After the title: a Badge with the state of the page. */
  status?: Content;
  /** Small facts in a row under the description: an owner, a date. */
  meta?: Content;
  /** The buttons of the page, with the primary one last. */
  actions?: Content;
  /** The heading level of the title. */
  as?: "h1" | "h2" | "h3";
  /** Tabs under the header; they stand on its line. */
  children?: Content;
};
/**
 * The top of a page in an app: where you are, what this page is, and what you can do here. The actions go under the title
 * when there is no room beside it.
 */
export function PageHeader({
  title,
  description,
  nav,
  media,
  status,
  meta,
  actions,
  as: Heading = "h1",
  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn("@container flex w-full flex-col gap-4 border-b border-line text-left", !children && "pb-5", className)}
      {...props}
    >
      {nav}
      <div className="flex flex-col gap-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {media && <div className="shrink-0">{media}</div>}
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1.5">
              <Heading className="text-h3 text-balance wrap-anywhere text-fg">{title}</Heading>
              {status}
            </div>
            {description && <p className="max-w-160 text-small text-fg-muted">{description}</p>}
            {meta && (
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-fg-muted [&_svg]:size-3.5">{meta}</div>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="-mb-px min-w-0 overflow-x-auto">{children}</div>}
    </header>
  );
}
/** One fact in `meta`: an icon with a short text. */
export function PageHeaderMeta({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="page-header-meta" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}
/** The way back to the page above, for pages without a Breadcrumb. */
export function PageHeaderBack({ asChild, className, children, ...props }: ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="page-header-back"
      className={cn(
        "group inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg",
        className,
      )}
      {...props}
    >
      <ArrowLeftStrokeIcon aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-0.5" />
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  );
}
