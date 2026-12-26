/** @jsxImportSource preact */
import { checkStrokeIcon, copyStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { IconButton } from "../icon-button/preact";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip/preact";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const CopyStrokeIcon = createIcon(copyStrokeIcon);

export type CodeBlockProps = Omit<ComponentProps<"figure">, "children"> & {
  code: string;
  /** Header text such as a file name or "terminal"; leave it out for Header=Off. */
  title?: string;
  copyLabel: string;
  /** Announced and shown on the button for a moment after copying. */
  copiedLabel: string;
  /** Highlighted code (colored spans made at build time); the plain `code` is shown when it is left out. */
  children?: Content;
  /** Set to false when a copy button for the same code sits elsewhere, such as the header of a block frame. */
  copyButton?: boolean;
};
type CopyButtonProps = Omit<ComponentProps<typeof IconButton>, "onClick" | "children" | "aria-label"> & {
  text: string;
  label: string;
  copiedLabel: string;
};
/**
 * A Ghost icon button that copies `text`. Its tooltip names the action on hover and says "Copied" for 2 seconds after a
 * click (the icon turns into a check), and the result is announced to screen readers.
 */
export function CopyButton({ text, label, copiedLabel, size = "sm", ...props }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <>
      <TooltipProvider>
        <Tooltip open={copied || hover} onOpenChange={setHover}>
          <TooltipTrigger asChild>
            <IconButton
              size={size}
              aria-label={copied ? copiedLabel : label}
              onClick={async () => {
                await navigator.clipboard?.writeText(text);
                setCopied(true);
              }}
              {...props}
            >
              {copied ? <CheckStrokeIcon /> : <CopyStrokeIcon />}
            </IconButton>
          </TooltipTrigger>
          <TooltipContent aria-hidden="true">{copied ? copiedLabel : label}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
/** Figma `Web / Code Block`: an r8 `surface` frame, a 40px header with a Ghost copy button, Lite Mono (Code) body. */
export function CodeBlock({ code, title, copyLabel, copiedLabel, copyButton = true, className, children, ...props }: CodeBlockProps) {
  const copy = copyButton && (
    <CopyButton text={code} label={copyLabel} copiedLabel={copiedLabel} className={cn(!title && "absolute top-2 right-2")} />
  );

  return (
    <figure data-slot="code-block" className={cn("relative w-full overflow-hidden rounded-md border border-line bg-surface", className)} {...props}>
      {title && (
        <figcaption className="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
          <span className="truncate text-caption font-medium text-fg-muted">{title}</span>
          {copy}
        </figcaption>
      )}
      {!title && copy}
      {/* Focusable so keyboard users can scroll a long line sideways. */}
      <pre tabIndex={0} className={cn("overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-code text-fg", !title && copyButton && "pr-12")}>
        <code>{children ?? code}</code>
      </pre>
    </figure>
  );
}
