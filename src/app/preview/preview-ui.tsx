import type { ReactNode } from "react";

/** One component on the preview page: a heading with an anchor and its examples. */
export function PreviewSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-8 flex-col gap-6 border-t border-line pt-10">
      <h2 id={`${id}-title`} className="text-h4">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A labeled row of examples (a variant, a size or a state). */
export function PreviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
      <p className="w-28 shrink-0 text-caption text-fg-muted">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
