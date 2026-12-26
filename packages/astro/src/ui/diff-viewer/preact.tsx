/** @jsxImportSource preact */
import { checkStrokeIcon, columnsStrokeIcon, fileCodeStrokeIcon, rowsStrokeIcon } from "@liteds/icons";
import { Fragment, useMemo, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { IconButton } from "../icon-button/preact";
import { CODE, diff, fold, LABELS, type Line, MARK, NUMBER, pairs, ROW, SIGN, SIGN_TONE } from "./diff-viewer";

const FileCodeStrokeIcon = createIcon(fileCodeStrokeIcon);
const RowsStrokeIcon = createIcon(rowsStrokeIcon);
const ColumnsStrokeIcon = createIcon(columnsStrokeIcon);
const CheckStrokeIcon = createIcon(checkStrokeIcon);

export type DiffViewerProps = Omit<ComponentProps<"figure">, "children" | "onReset"> & {
  /** Path of the file. */
  name: string;
  before: string;
  after: string;
  view?: "unified" | "split";
  /** Shows the switch between the two views when set. */
  onViewChange?: (view: "unified" | "split") => void;
  /** Lines without changes that stay visible around a change. */
  context?: number;
  /** Shows Accept and Reject. After an answer, the header says which one. */
  status?: "waiting" | "accepted" | "rejected";
  onAccept?: () => void;
  onReject?: () => void;
  labels?: Partial<typeof LABELS>;
};
function Text({ line }: { line: Line }): Content {
  if (!line.mark || line.mark[0] === line.mark[1]) return line.text || " ";
  const [from, to] = line.mark;
  return (
    <>
      {line.text.slice(0, from)}
      <span className={cn("rounded-sm", MARK[line.kind])}>{line.text.slice(from, to)}</span>
      {line.text.slice(to)}
    </>
  );
}
/**
 * What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches
 * without changes are folded. One column by default, or side by side where there is room.
 */
export function DiffViewer({
  name,
  before,
  after,
  view = "unified",
  onViewChange,
  context = 3,
  status,
  onAccept,
  onReject,
  labels,
  className,
  ...props
}: DiffViewerProps) {
  const l = { ...LABELS, ...labels };
  const lines = useMemo(() => diff(before, after), [before, after]);
  const parts = useMemo(() => fold(lines, context), [lines, context]);
  const [open, setOpen] = useState<number[]>([]);
  const added = lines.filter((line) => line.kind === "add").length;
  const removed = lines.filter((line) => line.kind === "remove").length;

  const sign = (line: Line) => (
    <td className={cn("w-5 pl-1 text-center align-top select-none", SIGN_TONE[line.kind])}>
      <span aria-hidden="true">{SIGN[line.kind]}</span>
      {line.kind !== "same" && <span className="sr-only">{line.kind === "add" ? l.add : l.remove}</span>}
    </td>
  );
  const unified = (list: Line[]) =>
    list.map((line) => (
      <tr key={`${line.old}-${line.new}`} data-kind={line.kind} className={ROW[line.kind]}>
        <td className={NUMBER}>{line.old}</td>
        <td className={NUMBER}>{line.new}</td>
        {sign(line)}
        <td className={CODE}>
          <Text line={line} />
        </td>
      </tr>
    ));
  const half = (line: Line | null, side: "old" | "new") => {
    const tone = line ? ROW[line.kind] : "bg-surface";
    return (
      <>
        <td className={cn(NUMBER, tone, side === "new" && "border-l border-line")}>{line?.[side]}</td>
        <td className={cn(CODE, "pl-2", tone)}>
          {line && line.kind !== "same" && <span className="sr-only">{line.kind === "add" ? l.add : l.remove} </span>}
          {line && <Text line={line} />}
        </td>
      </>
    );
  };
  const sideBySide = (list: Line[]) =>
    pairs(list).map(([left, right]) => (
      <tr key={`${left?.old}-${right?.new}`}>
        {half(left, "old")}
        {half(right, "new")}
      </tr>
    ));

  return (
    <figure
      data-slot="diff-viewer"
      data-view={view}
      className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <figcaption className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-surface py-1.5 pr-1.5 pl-3">
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <FileCodeStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
          <span title={name} className="truncate font-mono text-caption text-fg">
            {name}
          </span>
          <span className="flex shrink-0 gap-1.5 font-mono text-caption font-medium">
            <span className="text-success">
              <span aria-hidden="true">+{added}</span>
              <span className="sr-only">{l.added(added)}</span>
            </span>
            <span className="text-danger">
              <span aria-hidden="true">−{removed}</span>
              <span className="sr-only">{l.removed(removed)}</span>
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {onViewChange && (
            <IconButton
              size="sm"
              aria-label={view === "split" ? l.unified : l.split}
              onClick={() => onViewChange(view === "split" ? "unified" : "split")}
            >
              {view === "split" ? <RowsStrokeIcon /> : <ColumnsStrokeIcon />}
            </IconButton>
          )}
          {status === "waiting" && (
            <>
              <Button size="sm" variant="ghost" onClick={onReject}>
                {l.reject}
              </Button>
              <Button size="sm" onClick={onAccept}>
                {l.accept}
              </Button>
            </>
          )}
          <span role="status" className="text-caption font-medium empty:hidden">
            {status && status !== "waiting" && (
              <span
                className={cn(
                  "mr-1.5 inline-flex animate-spring-in items-center gap-1",
                  status === "accepted" ? "text-success" : "text-fg-muted",
                )}
              >
                {status === "accepted" && <CheckStrokeIcon aria-hidden="true" className="size-3.5" />}
                {l[status]}
              </span>
            )}
          </span>
        </span>
      </figcaption>
      {added + removed === 0 ? (
        <p className="px-4 py-6 text-center text-small text-fg-muted">{l.same}</p>
      ) : (
        <table className={cn("w-full border-collapse font-mono text-code text-fg", view === "split" && "table-fixed")}>
          {view === "split" && (
            <colgroup>
              <col className="w-10" />
              <col />
              <col className="w-10" />
              <col />
            </colgroup>
          )}
          <tbody>
            {parts.map((part) => (
              <Fragment key={part.from}>
                {part.hidden && !open.includes(part.from) ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <button
                        type="button"
                        onClick={() => setOpen([...open, part.from])}
                        className="flex h-8 w-full cursor-pointer items-center justify-center bg-surface font-sans text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:-outline-offset-2"
                      >
                        {l.hidden(part.lines.length)}
                      </button>
                    </td>
                  </tr>
                ) : view === "split" ? (
                  sideBySide(part.lines)
                ) : (
                  unified(part.lines)
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}
