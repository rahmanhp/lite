/** @jsxImportSource preact */
import { checkCircleStrokeIcon, infoStrokeIcon, warningStrokeIcon } from "@liteds/icons";
import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { alertVariants } from "./alert";

const InfoStrokeIcon = createIcon(infoStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);
const WarningStrokeIcon = createIcon(warningStrokeIcon);

const ICONS = { info: InfoStrokeIcon, success: CheckCircleStrokeIcon, warning: WarningStrokeIcon, danger: WarningStrokeIcon } as const;
export type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Replaces the tone's icon; pass `null` for none. */
    icon?: Content;
    /** Shown at the end, such as a close IconButton. */
    action?: Content;
  };
/** Danger and Warning are announced right away (`role="alert"`); Info and Success politely (`role="status"`). */
export function Alert({ className, tone, icon, action, children, ...props }: AlertProps) {
  const t = tone ?? "info";
  const Icon = ICONS[t];
  return (
    <div
      data-slot="alert"
      role={t === "danger" || t === "warning" ? "alert" : "status"}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {icon === undefined ? <Icon aria-hidden="true" /> : icon}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {action}
    </div>
  );
}
export function AlertTitle({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="alert-title" className={cn("text-small font-semibold text-fg", className)} {...props} />;
}
export function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("text-small text-fg-muted", className)} {...props} />;
}
/** Text actions under the description (Body/Small Medium, 6px above). */
export function AlertActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-actions" className={cn("flex gap-3 pt-1.5 text-small font-medium", className)} {...props} />;
}
