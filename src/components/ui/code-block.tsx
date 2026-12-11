"use client";

import { CheckIcon, CopyIcon } from "lite-icons-react";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

export type CodeBlockProps = Omit<ComponentProps<"figure">, "children"> & {
  code: string;
  /** Header text such as a file name or "terminal"; leave it out for Header=Off. */
  title?: string;
  copyLabel: string;
  /** Announced and shown on the button for a moment after copying. */
  copiedLabel: string;
  /** Highlighted code (colored spans made at build time); the plain `code` is shown when it is left out. */
  children?: ReactNode;
};

/** Figma `Web / Code Block`: an r8 `surface` frame, a 40px header with a Ghost copy button, JetBrains Mono (Code) body. */
export function CodeBlock({ code, title, copyLabel, copiedLabel, className, children, ...props }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = (
    <IconButton
      size="sm"
      aria-label={copied ? copiedLabel : copyLabel}
      onClick={async () => {
        await navigator.clipboard?.writeText(code);
        setCopied(true);
      }}
      className={cn(!title && "absolute top-2 right-2")}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </IconButton>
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
      <pre tabIndex={0} className={cn("overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-code text-fg", !title && "pr-12")}>
        <code>{children ?? code}</code>
      </pre>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </figure>
  );
}
