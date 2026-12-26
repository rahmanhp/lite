/** @jsxImportSource preact */
import { checkStrokeIcon, minusStrokeIcon } from "@liteds/icons";
import { Fragment } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Badge } from "../badge/preact";
import { type ComparisonColumn, type ComparisonRow, LABELS } from "./comparison-table";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const MinusStrokeIcon = createIcon(minusStrokeIcon);

export type ComparisonTableProps = Omit<ComponentProps<"table">, "children"> & {
  /** What is compared, read by screen readers. */
  caption: string;
  columns: ComparisonColumn[];
  groups: { title?: string; rows: ComparisonRow[] }[];
  labels?: Partial<typeof LABELS>;
};
/** Plans or products next to each other, one feature per row. The names of the features stay in view when it scrolls sideways. */
export function ComparisonTable({ caption, columns, groups, labels, className, ...props }: ComparisonTableProps) {
  const l = { ...LABELS, ...labels };
  const first = "sticky left-0 z-10 bg-bg";
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="relative w-full overflow-x-auto rounded-lg border border-line bg-bg">
      <table data-slot="comparison-table" className={cn("w-full border-separate border-spacing-0 text-left text-small text-fg", className)} {...props}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <td className={cn(first, "w-36 min-w-36 border-b border-line sm:w-56")}>
              <span className="sr-only">{l.feature}</span>
            </td>
            {columns.map((column) => (
              <th key={column.id} scope="col" className={cn("min-w-32 border-b border-line p-4 text-center align-top font-regular", column.badge && "bg-surface")}>
                <span className="flex flex-col items-center gap-1">
                  <span className="flex min-h-5 flex-wrap items-center justify-center gap-1.5 text-body font-semibold">
                    {column.name}
                    {column.badge && <Badge>{column.badge}</Badge>}
                  </span>
                  {column.detail && <span className="text-caption text-fg-muted">{column.detail}</span>}
                  {column.action && <span className="mt-2 w-full">{column.action}</span>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group, g) => (
          <tbody key={group.title ?? g}>
            {group.title && (
              <tr>
                <th scope="rowgroup" className={cn(first, "border-b border-line px-4 pt-5 pb-2 text-caption font-semibold text-fg-muted")}>
                  {group.title}
                </th>
                {columns.map((column) => (
                  <td key={column.id} className={cn("border-b border-line", column.badge && "bg-surface")} />
                ))}
              </tr>
            )}
            {group.rows.map((row, r) => {
              const line = !(g === groups.length - 1 && r === group.rows.length - 1) && "border-b border-line";
              return (
                <tr key={row.label}>
                  <th scope="row" className={cn(first, line, "px-4 py-3 align-middle font-regular")}>
                    {row.label}
                    {row.detail && <span className="block text-caption text-fg-muted">{row.detail}</span>}
                  </th>
                  {columns.map((column) => {
                    const value = row.values[column.id] ?? false;
                    return (
                      <td key={column.id} className={cn(line, "px-4 py-3 text-center align-middle", column.badge && "bg-surface")}>
                        {typeof value === "boolean" ? (
                          <Fragment>
                            {value ? (
                              <CheckStrokeIcon aria-hidden="true" className="mx-auto size-4.5 text-link" />
                            ) : (
                              <MinusStrokeIcon aria-hidden="true" className="mx-auto size-4 text-fg-subtle" />
                            )}
                            <span className="sr-only">{value ? l.yes : l.no}</span>
                          </Fragment>
                        ) : (
                          value
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
