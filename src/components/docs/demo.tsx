import { CancelIcon, CheckCircleIcon } from "lite-icons-react";
import type { ReactNode } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";

/**
 * Figma docs `Preview`: real components on a `surface` stage. The stage is a picture (inert and hidden from assistive
 * tech), so `label` describes it; `caption` shows under it.
 */
export function Preview({ label, caption, className, children }: { label: string; caption?: string; className?: string; children: ReactNode }) {
  return (
    <figure className="mt-5" aria-label={caption ? undefined : label}>
      <div
        inert
        aria-hidden="true"
        className={cn("flex min-h-28 flex-wrap items-center justify-center gap-4 rounded-xl border border-line bg-surface px-6 py-10", className)}
      >
        {children}
      </div>
      {caption ? <figcaption className="mt-3 text-caption text-fg-muted">{caption}</figcaption> : null}
    </figure>
  );
}

function Example({ kind, caption, children }: { kind: "do" | "dont"; caption: string; children: ReactNode }) {
  const Icon = kind === "do" ? CheckCircleIcon : CancelIcon;
  return (
    <figure className="flex flex-col">
      <div
        inert
        aria-hidden="true"
        className="flex min-h-40 flex-wrap items-center justify-center gap-3 rounded-xl border border-line bg-surface p-6"
      >
        {children}
      </div>
      <div className={cn("mt-2.5 h-1 rounded-full", kind === "do" ? "bg-success" : "bg-danger")} />
      <figcaption className="mt-3 flex flex-col gap-1.5">
        <span className={cn("inline-flex items-center gap-2 text-small font-medium", kind === "do" ? "text-success" : "text-danger")}>
          <Icon aria-hidden="true" className="size-4.5" />
          {kind === "do" ? copy.docs.do : copy.docs.dont}
        </span>
        <span className="text-small text-fg-muted">{caption}</span>
      </figcaption>
    </figure>
  );
}

/** Figma docs `Do and dont`: two examples side by side (stacked on phones), a green or red bar and a caption under each. */
export function DoDont({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function Do(props: { caption: string; children: ReactNode }) {
  return <Example kind="do" {...props} />;
}

export function Dont(props: { caption: string; children: ReactNode }) {
  return <Example kind="dont" {...props} />;
}
