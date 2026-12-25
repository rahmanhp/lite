"use client";

import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-react";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { fieldAction, fill } from "./input-utils";

const LABELS = { copy: "Copy {name}", copied: "Copied", empty: "Not set" };

export type KeyValueItem = {
  /** The name of the fact. */
  label: string;
  /** The fact. Leave it out when it is not known: the row says so. */
  value?: ReactNode;
  icon?: ReactNode;
  /** Adds a button that copies this text. */
  copy?: string;
};

export type KeyValueListProps = Omit<ComponentProps<"dl">, "children"> & {
  items: KeyValueItem[];
  /** `rows` has the name left and the value right, `stacked` has the value under the name, `grid` sets those in columns. */
  layout?: "rows" | "stacked" | "grid";
  labels?: Partial<typeof LABELS>;
};

/** The facts about one thing, such as an order or a server: each name with its value. */
export function KeyValueList({ items, layout = "rows", labels, className, ...props }: KeyValueListProps) {
  const l = { ...LABELS, ...labels };
  return (
    <div className="@container w-full">
      <dl
        data-slot="key-value-list"
        className={cn(
          "w-full text-left",
          layout === "rows" && "divide-y divide-line",
          layout === "stacked" && "flex flex-col gap-4",
          layout === "grid" && "grid grid-cols-1 gap-x-6 gap-y-4 @min-[22rem]:grid-cols-2 @min-[40rem]:grid-cols-3",
          className,
        )}
        {...props}
      >
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              "flex min-w-0",
              layout === "rows" ? "min-h-11 flex-col justify-center gap-0.5 py-2 @min-[22rem]:flex-row @min-[22rem]:items-center @min-[22rem]:justify-between @min-[22rem]:gap-4" : "flex-col gap-1",
            )}
          >
            <dt className="flex shrink-0 items-center gap-2 text-small text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0">
              {item.icon}
              {item.label}
            </dt>
            <dd className={cn("flex min-w-0 items-center gap-1 text-small font-medium text-fg", layout === "rows" && "@min-[22rem]:justify-end @min-[22rem]:text-right")}>
              {item.value === undefined || item.value === null || item.value === "" ? (
                <span className="font-regular text-fg-muted">{l.empty}</span>
              ) : (
                <span className="min-w-0 wrap-anywhere">{item.value}</span>
              )}
              {item.copy !== undefined && <CopyAction text={item.copy} label={fill(l.copy, { name: item.label })} done={l.copied} />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A small button that copies a text and shows a check for two seconds. */
export function CopyAction({ text, label, done, className }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() =>
          // A refused clipboard says nothing, rather than a false "Copied".
          navigator.clipboard?.writeText(text).then(
            () => setCopied(true),
            () => undefined,
          )
        }
        className={cn(fieldAction, className)}
      >
        {copied ? <CheckStrokeIcon aria-hidden="true" className="animate-spring-in text-success" /> : <CopyStrokeIcon aria-hidden="true" />}
      </button>
      <span role="status" className="sr-only">
        {copied ? done : ""}
      </span>
    </>
  );
}
