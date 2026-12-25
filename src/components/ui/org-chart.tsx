"use client";

import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { fill } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";

const LABELS = { chart: "Organization", show: "Show the {count} people under {name}", hide: "Hide the people under {name}" };

export type OrgPerson = PickablePerson & {
  /** The people who report to this one. */
  reports?: OrgPerson[];
};

export type OrgChartProps = Omit<ComponentProps<"div">, "children" | "onSelect"> & {
  root: OrgPerson;
  /** `list` goes down the page with steps to the right, for narrow places and big teams. */
  layout?: "tree" | "list";
  /** Levels that are open at the start. */
  defaultDepth?: number;
  onPersonSelect?: (person: OrgPerson) => void;
  labels?: Partial<typeof LABELS>;
};

const total = (person: OrgPerson): number => (person.reports ?? []).reduce((sum, report) => sum + 1 + total(report), 0);

/** Who works with whom, from the top down. Each team opens and closes. */
export function OrgChart({ root, layout = "tree", defaultDepth = 2, onPersonSelect, labels, className, ...props }: OrgChartProps) {
  const l = { ...LABELS, ...labels };
  return (
    <div
      data-slot="org-chart"
      role="region"
      aria-label={l.chart}
      tabIndex={0}
      className={cn("w-full text-left", layout === "tree" && "flex overflow-x-auto overscroll-x-contain p-1", className)}
      {...props}
    >
      <ul role="list" className={cn(layout === "tree" ? "mx-auto flex w-max" : "flex flex-col")}>
        <Branch person={root} level={1} layout={layout} depth={defaultDepth} onPersonSelect={onPersonSelect} l={l} />
      </ul>
    </div>
  );
}

type BranchProps = { person: OrgPerson; level: number; layout: "tree" | "list"; depth: number; onPersonSelect?: (person: OrgPerson) => void; l: typeof LABELS };

function Branch({ person, level, layout, depth, onPersonSelect, l }: BranchProps) {
  const reports = person.reports ?? [];
  const [open, setOpen] = useState(level < depth);
  const tree = layout === "tree";
  const Card = onPersonSelect ? "button" : "div";
  const card = (
    <Card
      type={onPersonSelect ? "button" : undefined}
      onClick={onPersonSelect && (() => onPersonSelect(person))}
      className={cn(
        "flex items-center gap-2.5 rounded-md border border-line bg-bg p-2.5 text-left",
        tree ? "w-44" : "min-w-0 flex-1",
        onPersonSelect && "cursor-pointer transition-colors hover:bg-muted",
      )}
    >
      <PersonAvatar person={person} className="size-8 text-caption font-semibold" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-small font-medium text-fg">{person.name}</span>
        {person.detail && <span className="truncate text-caption text-fg-muted">{person.detail}</span>}
      </span>
    </Card>
  );
  const toggle = reports.length > 0 && (
    <button
      type="button"
      aria-expanded={open}
      aria-label={fill(open ? l.hide : l.show, { name: person.name, count: total(person) })}
      onClick={() => setOpen(!open)}
      className="relative z-10 inline-flex h-6 min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-full border border-line-strong bg-bg px-1 text-caption text-fg-muted tabular-nums transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3"
    >
      {open ? <MinusStrokeIcon aria-hidden="true" /> : <PlusStrokeIcon aria-hidden="true" />}
      {!open && total(person)}
    </button>
  );
  const children = open && reports.length > 0 && (
    <ul role="list" className={cn("animate-fade-in", tree ? "flex items-start pt-5" : "ml-5 flex flex-col border-l border-line-strong")}>
      {reports.map((report) => (
        <Branch key={report.id} person={report} level={level + 1} layout={layout} depth={depth} onPersonSelect={onPersonSelect} l={l} />
      ))}
    </ul>
  );

  if (!tree) {
    return (
      <li className={cn("relative pt-2", level > 1 && "pl-5 before:absolute before:top-9 before:left-0 before:h-px before:w-5 before:bg-line-strong")}>
        <div className="flex items-center gap-2">
          {card}
          {toggle}
        </div>
        {children}
      </li>
    );
  }
  return (
    <li
      className={cn(
        "flex flex-col items-center px-2",
        // The line to the person above, and the line that joins the people next to each other.
        level > 1 &&
          "relative before:absolute before:-top-5 before:left-1/2 before:h-5 before:w-px before:bg-line-strong after:absolute after:-top-5 after:h-px after:bg-line-strong not-first:not-last:after:inset-x-0 first:after:right-0 first:after:left-1/2 last:after:right-1/2 last:after:left-0 only:after:hidden",
      )}
    >
      {card}
      {toggle && (
        <span className="flex flex-col items-center">
          <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
          {toggle}
          {/* Down to the line of the next row, which starts 20px above it. */}
          {open && <span aria-hidden="true" className="h-3 w-px bg-line-strong" />}
        </span>
      )}
      {children}
    </li>
  );
}
