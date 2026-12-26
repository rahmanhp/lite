/** @jsxImportSource preact */
import { arrowClockwiseStrokeIcon, checkStrokeIcon, copyStrokeIcon, thumbDownStrokeIcon, thumbUpStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { Toolbar } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip/preact";
import { LABELS, type MessageRating } from "./message-actions";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const CopyStrokeIcon = createIcon(copyStrokeIcon);
const ThumbUpStrokeIcon = createIcon(thumbUpStrokeIcon);
const ThumbDownStrokeIcon = createIcon(thumbDownStrokeIcon);
const ArrowClockwiseStrokeIcon = createIcon(arrowClockwiseStrokeIcon);

export type MessageActionsProps = Omit<ComponentProps<typeof Toolbar.Root>, "children"> & {
  /** What Copy puts on the clipboard. Shows Copy when set. */
  text?: string;
  rating?: MessageRating;
  /** Shows Good and Bad when set. A second press on the chosen one gives `null`. */
  onRatingChange?: (rating: MessageRating) => void;
  /** Shows Try again when set. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
  /** More controls at the end of the row, such as Branch Switcher. */
  children?: Content;
};
type ActionProps = Omit<ComponentProps<typeof IconButton>, "aria-label"> & {
  label: string;
  /** Keep the tooltip open, to say what just happened. */
  hold?: boolean;
};
function Action({ label, hold = false, className, ...props }: ActionProps) {
  const [hover, setHover] = useState(false);
  return (
    <Tooltip open={hold || hover} onOpenChange={setHover}>
      <TooltipTrigger asChild>
        <Toolbar.Button asChild>
          <IconButton size="sm" aria-label={label} className={cn("text-fg-muted hover:text-fg", className)} {...props} />
        </Toolbar.Button>
      </TooltipTrigger>
      <TooltipContent aria-hidden="true">{label}</TooltipContent>
    </Tooltip>
  );
}
/**
 * Figma `Web / Message Actions`: copy, rate or retry a reply. 32px ghost buttons in a toolbar: Tab reaches the row
 * once and the arrow keys move inside it. The chosen rating is `link` on `primary-subtle`.
 */
export function MessageActions({
  text,
  rating = null,
  onRatingChange,
  onRetry,
  labels,
  className,
  children,
  ...props
}: MessageActionsProps) {
  const l = { ...LABELS, ...labels };
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text ?? "");
      setCopied(true);
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied".
    }
  };
  const chosen = "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link";

  return (
    <TooltipProvider>
      <Toolbar.Root
        data-slot="message-actions"
        aria-label={l.actions}
        className={cn("flex w-fit items-center gap-0.5", className)}
        {...props}
      >
        {text !== undefined && (
          <Action
            label={copied ? l.copied : l.copy}
            hold={copied}
            onClick={copy}
            className={cn(copied && "text-success hover:text-success")}
          >
            {copied ? <CheckStrokeIcon /> : <CopyStrokeIcon />}
          </Action>
        )}
        {onRatingChange && (
          <>
            <Action
              label={l.good}
              aria-pressed={rating === "good"}
              onClick={() => onRatingChange(rating === "good" ? null : "good")}
              className={cn(rating === "good" && chosen)}
            >
              <ThumbUpStrokeIcon />
            </Action>
            <Action
              label={l.bad}
              aria-pressed={rating === "bad"}
              onClick={() => onRatingChange(rating === "bad" ? null : "bad")}
              className={cn(rating === "bad" && chosen)}
            >
              <ThumbDownStrokeIcon />
            </Action>
          </>
        )}
        {onRetry && (
          <Action label={l.retry} onClick={onRetry}>
            <ArrowClockwiseStrokeIcon />
          </Action>
        )}
        {children}
        <span role="status" className="sr-only">
          {copied ? l.copied : ""}
        </span>
      </Toolbar.Root>
    </TooltipProvider>
  );
}
