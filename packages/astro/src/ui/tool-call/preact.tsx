/** @jsxImportSource preact */
import { chevronDownStrokeIcon, warningCircleStrokeIcon, wrenchStrokeIcon } from "@liteds/icons";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { Collapsible as CollapsiblePrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { Spinner } from "../spinner/preact";
import { LABELS } from "./tool-call";

const WarningCircleStrokeIcon = createIcon(warningCircleStrokeIcon);
const WrenchStrokeIcon = createIcon(wrenchStrokeIcon);
const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);

export type ToolCallProps = Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "children"> & {
  /** What the tool does, for people: a verb and an object, such as "Search files". */
  name: string;
  status?: "running" | "done" | "error";
  /** One line: what it is doing, what came out, or what went wrong. */
  details?: string;
  /** The exact data, shown when it is open. Objects are written as JSON. */
  input?: string | object;
  output?: string | object;
  /** Icon of the tool. A wrench when left out. */
  icon?: Content;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
};
function Data({ label, value }: { label: string; value: string | object }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption text-fg-muted">{label}</span>
      <pre className="rounded-md bg-surface px-2.5 py-2 font-mono text-code wrap-anywhere whitespace-pre-wrap text-fg">
        {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}
/**
 * Figma `Web / Tool Call`: one thing the assistant does with a tool. A bordered card (radius lg) with a 32px icon tile,
 * the name and one line of details; the header opens the input and output. Closed by default, also after an error.
 */
export function ToolCall({
  name,
  status = "running",
  details,
  input,
  output,
  icon,
  onRetry,
  labels,
  className,
  ...props
}: ToolCallProps) {
  const l = { ...LABELS, ...labels };
  const failed = status === "error";
  const hasData = input !== undefined || output !== undefined;
  const header = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
          failed ? "bg-danger-subtle text-danger" : "bg-muted text-fg-muted",
        )}
      >
        {status === "running" ? (
          <Spinner size={16} className="[&_circle]:stroke-line-strong" />
        ) : failed ? (
          <WarningCircleStrokeIcon />
        ) : (
          (icon ?? <WrenchStrokeIcon />)
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
        <span className="text-small font-medium text-fg">{name}</span>
        {details && <span className={cn("text-caption", failed ? "text-danger" : "text-fg-muted")}>{details}</span>}
      </span>
    </>
  );
  const row = "flex min-w-0 flex-1 items-center gap-3";
  return (
    <CollapsiblePrimitive.Root
      data-slot="tool-call"
      data-status={status}
      className={cn("w-full rounded-lg border border-line bg-bg px-3 py-2.5", className)}
      {...props}
    >
      <div className="flex items-center gap-3">
        {hasData ? (
          <CollapsiblePrimitive.Trigger className={cn(row, "group cursor-pointer rounded-md")}>
            {header}
            <ChevronDownStrokeIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
            />
          </CollapsiblePrimitive.Trigger>
        ) : (
          <div className={row}>{header}</div>
        )}
        {failed && onRetry && (
          <Button size="sm" variant="secondary" onClick={onRetry}>
            {l.retry}
          </Button>
        )}
      </div>
      {/* Announces the start and the result once, not every change of the details. */}
      <span role="status" className="sr-only">
        {status === "running" ? name : [name, details].filter(Boolean).join(", ")}
      </span>
      {hasData && (
        <CollapsiblePrimitive.Content className="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
          <div className="flex flex-col gap-3 pt-3">
            {input !== undefined && <Data label={l.input} value={input} />}
            {output !== undefined && <Data label={l.output} value={output} />}
          </div>
        </CollapsiblePrimitive.Content>
      )}
    </CollapsiblePrimitive.Root>
  );
}
