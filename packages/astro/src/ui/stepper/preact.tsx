/** @jsxImportSource preact */
import { checkStrokeIcon } from "@liteds/icons";
import { Children, Fragment } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import type { StepStatus } from "./stepper";

const CheckStrokeIcon = createIcon(checkStrokeIcon);

export type StepperProps = ComponentProps<"ol"> & { orientation?: "horizontal" | "vertical" };
/** Figma `Web / Stepper`: steps joined by 1px `line` connectors, Horizontal or Vertical. */
export function Stepper({ className, orientation = "horizontal", children, ...props }: StepperProps) {
  const steps = Children.toArray(children);
  return (
    <ol
      data-slot="stepper"
      data-orientation={orientation}
      className={cn("flex", orientation === "horizontal" ? "flex-wrap items-center gap-3" : "flex-col gap-2", className)}
      {...props}
    >
      {steps.map((step, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <li
              role="presentation"
              aria-hidden="true"
              className={cn("bg-line", orientation === "horizontal" ? "h-px w-10" : "ml-3 h-4 w-px")}
            />
          )}
          {step}
        </Fragment>
      ))}
    </ol>
  );
}
export type StepProps = Omit<ComponentProps<"li">, "children"> & {
  status: StepStatus;
  /** The number shown while not done. */
  index: number;
  children: Content;
  /** Read after the label, such as "completed" (Done is otherwise shown only by the check). */
  statusLabel?: string;
};
/** Figma `Web / Step`: Done (`primary` with a check), Current (`link` ring), Upcoming (`line-strong` ring, muted). */
export function Step({ className, status, index, children, statusLabel, ...props }: StepProps) {
  return (
    <li
      data-slot="step"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cn("flex items-center gap-2 text-small font-semibold", status === "upcoming" ? "text-fg-muted" : "text-fg", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium",
          status === "done" && "bg-primary text-primary-fg",
          status === "current" && "border-2 border-link text-link",
          status === "upcoming" && "border border-line-strong text-fg-muted",
        )}
      >
        {status === "done" ? <CheckStrokeIcon className="size-3.5" /> : index}
      </span>
      {children}
      {statusLabel && <span className="sr-only">({statusLabel})</span>}
    </li>
  );
}
