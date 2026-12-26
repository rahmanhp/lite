/** @jsxImportSource preact */
import { checkStrokeIcon, copyStrokeIcon, eyeSlashStrokeIcon, eyeStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText } from "../input-utils/input-utils";
import type { FieldInputProps } from "../input-utils/preact";
import { LABELS } from "./copy-field";

const EyeSlashStrokeIcon = createIcon(eyeSlashStrokeIcon);
const EyeStrokeIcon = createIcon(eyeStrokeIcon);
const CheckStrokeIcon = createIcon(checkStrokeIcon);
const CopyStrokeIcon = createIcon(copyStrokeIcon);

export type CopyFieldProps = FieldInputProps & {
  /** The text to copy, such as a link or an API key. */
  value: string;
  size?: FieldSize;
  /** Hides the text behind dots, with a button to show it. Copy still copies the real text. */
  secret?: boolean;
  onCopied?: () => void;
  labels?: Partial<typeof LABELS>;
};
/** Text people take somewhere else: a link, a key or a code, in a field they can't change, with a Copy button. */
export function CopyField({ value, size = "md", secret = false, onCopied, labels, className, onFocus, ...props }: CopyFieldProps) {
  const l = { ...LABELS, ...labels };
  const [shown, setShown] = useState(!secret);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied". The text can still be selected.
    }
  };
  return (
    <div data-slot="copy-field" className={cn(fieldBox, fieldSizes[size], className)}>
      <input
        type="text"
        readOnly
        value={shown ? value : "•".repeat(Math.min(value.length, 24))}
        onFocus={(event) => {
          onFocus?.(event);
          event.currentTarget.select();
        }}
        // Copying the selection of a hidden key gives the key, not the dots.
        onCopy={(event) => {
          if (shown) return;
          event.preventDefault();
          event.clipboardData!.setData("text/plain", value);
        }}
        className={cn(fieldText, "truncate pr-2 pl-3 font-mono")}
        {...props}
      />
      {secret && (
        <button type="button" aria-label={shown ? l.hide : l.show} onClick={() => setShown(!shown)} className={cn(fieldAction, "mr-1.5")}>
          {shown ? <EyeSlashStrokeIcon aria-hidden="true" /> : <EyeStrokeIcon aria-hidden="true" />}
        </button>
      )}
      <button
        type="button"
        onClick={copy}
        className={cn(
          "flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-r-md border-l border-line px-3 text-small font-medium transition-colors hover:bg-muted focus-visible:-outline-offset-2 [&_svg]:size-4",
          copied && "text-success",
        )}
      >
        {copied ? <CheckStrokeIcon aria-hidden="true" className="animate-spring-in" /> : <CopyStrokeIcon aria-hidden="true" />}
        {/* Both words take the same place, so the field does not change its width. */}
        <span className="grid *:col-start-1 *:row-start-1">
          <span aria-hidden={copied || undefined} className={cn(copied && "invisible")}>{l.copy}</span>
          <span aria-hidden={!copied || undefined} className={cn(!copied && "invisible")}>{l.copied}</span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? l.copied : ""}
      </span>
    </div>
  );
}
