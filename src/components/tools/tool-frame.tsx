import { SparkleStrokeIcon } from "@liteds/icons-react";
import type { ReactNode } from "react";

/** Figma `Tool / …` frame: a surface header with a sparkle and the tool name, an action slot and the tool below. */
export function ToolFrame({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-6 overflow-hidden rounded-lg border border-line bg-bg">
      <header className="flex min-h-11 items-center justify-between gap-3 border-b border-line bg-surface px-4 py-1.5">
        <h2 className="flex items-center gap-2 text-small font-medium text-fg">
          <SparkleStrokeIcon aria-hidden="true" className="size-4 text-link" />
          {title}
        </h2>
        {action}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

