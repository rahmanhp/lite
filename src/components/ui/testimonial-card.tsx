import { StarSolidIcon } from "@liteds/icons-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const LABELS = { rating: "{count} of 5 stars" };

export type TestimonialCardProps = Omit<ComponentProps<"figure">, "children"> & {
  /** What the person said, in their own words. */
  children: ReactNode;
  name: string;
  /** Their job and company. */
  role?: ReactNode;
  /** An Avatar. */
  avatar?: ReactNode;
  /** The logo of the company. */
  logo?: ReactNode;
  /** Stars, from 1 to 5. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Large words without a box, for one quote on its own. */
  size?: "md" | "lg";
  labels?: Partial<typeof LABELS>;
};

/** What somebody said about a product, with their name, picture and job. */
export function TestimonialCard({ children, name, role, avatar, logo, rating, size = "md", labels, className, ...props }: TestimonialCardProps) {
  const large = size === "lg";
  return (
    <figure
      data-slot="testimonial-card"
      className={cn(
        "flex w-full flex-col text-fg",
        large ? "max-w-180 items-center gap-8 text-center" : "max-w-96 gap-5 rounded-lg border border-line bg-bg p-5 text-left",
        className,
      )}
      {...props}
    >
      {logo}
      {rating && (
        <div role="img" aria-label={(labels?.rating ?? LABELS.rating).replace("{count}", String(rating))} className="flex gap-0.5 text-warning">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarSolidIcon key={star} aria-hidden="true" className={cn("size-4", star > rating && "text-line-strong")} />
          ))}
        </div>
      )}
      <blockquote className={cn("text-pretty", large ? "text-h3" : "text-body")}>{children}</blockquote>
      <figcaption className={cn("flex items-center gap-3 text-left", !large && "mt-auto")}>
        {avatar}
        <span className="flex min-w-0 flex-col">
          <span className="text-small font-medium">{name}</span>
          {role && <span className="text-caption text-fg-muted">{role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
