/** @jsxImportSource preact */
import { cancelStrokeIcon, codeStrokeIcon, downloadSimpleStrokeIcon, eyeStrokeIcon, fileTextStrokeIcon, fullscreenEnterStrokeIcon, fullscreenExitStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { Tabs as TabsPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { BranchSwitcher } from "../branch-switcher/preact";
import { CopyButton } from "../code-block/preact";
import { IconButton } from "../icon-button/preact";
import { Spinner } from "../spinner/preact";
import { LABELS } from "./artifact-panel";

const FileTextStrokeIcon = createIcon(fileTextStrokeIcon);
const DownloadSimpleStrokeIcon = createIcon(downloadSimpleStrokeIcon);
const FullscreenExitStrokeIcon = createIcon(fullscreenExitStrokeIcon);
const FullscreenEnterStrokeIcon = createIcon(fullscreenEnterStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);
const EyeStrokeIcon = createIcon(eyeStrokeIcon);
const CodeStrokeIcon = createIcon(codeStrokeIcon);

export type ArtifactPanelProps = Omit<ComponentProps<"section">, "title" | "children"> & {
  title: string;
  /** The kind of work, such as "Document" or "Web page". */
  type?: string;
  icon?: Content;
  /** The finished work, as people will see it. */
  preview?: Content;
  /** Its source. With both, Preview and Code show up as two views. */
  code?: string;
  /** Highlighted code, shown instead of the plain `code`. */
  codeView?: Content;
  /** `writing` shows a spinner next to the type while the work comes in. */
  status?: "ready" | "writing";
  /** The version on screen, from 0, and how many there are. */
  version?: number;
  versions?: number;
  onVersionChange?: (version: number) => void;
  onDownload?: () => void;
  /** Shows Full screen when set. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Shows Close when set. */
  onClose?: () => void;
  labels?: Partial<typeof LABELS>;
};
/**
 * The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version
 * and what you can do with it, then the work itself, as a preview or as code. It fills the height of its parent.
 */
export function ArtifactPanel({
  title,
  type,
  icon,
  preview,
  code,
  codeView,
  status = "ready",
  version = 0,
  versions = 1,
  onVersionChange,
  onDownload,
  expanded = false,
  onExpandedChange,
  onClose,
  labels,
  className,
  ...props
}: ArtifactPanelProps) {
  const l = { ...LABELS, ...labels };
  const [view, setView] = useState<string>(preview === undefined ? "code" : "preview");
  const both = preview !== undefined && code !== undefined;
  const source = (
    // Focusable so keyboard users can scroll it.
    <pre tabIndex={0} className="h-full overflow-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2">
      <code>{codeView ?? code}</code>
    </pre>
  );
  const tab =
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2 max-sm:px-1.5 text-caption font-medium text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm focus-visible:outline-none [&_svg]:size-3.5";

  return (
    <TabsPrimitive.Root value={view} onValueChange={setView} asChild>
      <section
        data-slot="artifact-panel"
        data-status={status}
        aria-label={title}
        className={cn("flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-line bg-bg text-left", className)}
        {...props}
      >
        <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-2 pr-2 pl-3 max-sm:gap-x-1 max-sm:pl-2">
          <span className="flex min-w-32 flex-1 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link [&_svg]:size-4"
            >
              {status === "writing" ? <Spinner size={16} className="[&_circle]:stroke-line-strong" /> : (icon ?? <FileTextStrokeIcon />)}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-small font-medium text-fg">{title}</span>
              <span role="status" className="truncate text-caption text-fg-muted">
                {status === "writing" ? l.writing : type}
              </span>
            </span>
          </span>
          <span className="flex shrink-0 items-center sm:gap-1">
            <BranchSwitcher index={version} count={versions} onIndexChange={onVersionChange} />
            {code !== undefined && <CopyButton text={code} label={l.copy} copiedLabel={l.copied} />}
            {onDownload && (
              <IconButton size="sm" aria-label={l.download} onClick={onDownload}>
                <DownloadSimpleStrokeIcon />
              </IconButton>
            )}
            {onExpandedChange && (
              <IconButton size="sm" aria-label={expanded ? l.collapse : l.expand} onClick={() => onExpandedChange(!expanded)}>
                {expanded ? <FullscreenExitStrokeIcon /> : <FullscreenEnterStrokeIcon />}
              </IconButton>
            )}
            {onClose && (
              <IconButton size="sm" aria-label={l.close} onClick={onClose}>
                <CancelStrokeIcon />
              </IconButton>
            )}
          </span>
          {both && (
            <TabsPrimitive.List aria-label={l.view} className="inline-flex rounded-md bg-muted p-0.5">
              <TabsPrimitive.Trigger value="preview" className={tab}>
                <EyeStrokeIcon aria-hidden="true" className="max-sm:hidden" />
                {l.preview}
              </TabsPrimitive.Trigger>
              <TabsPrimitive.Trigger value="code" className={tab}>
                <CodeStrokeIcon aria-hidden="true" className="max-sm:hidden" />
                {l.code}
              </TabsPrimitive.Trigger>
            </TabsPrimitive.List>
          )}
        </header>
        {both ? (
          <>
            <TabsPrimitive.Content value="preview" className="min-h-0 flex-1 animate-fade-in overflow-auto focus-visible:-outline-offset-2">
              {preview}
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="code" tabIndex={-1} className="min-h-0 flex-1 animate-fade-in">
              {source}
            </TabsPrimitive.Content>
          </>
        ) : (
          <div className="min-h-0 flex-1 overflow-auto">{preview ?? source}</div>
        )}
      </section>
    </TabsPrimitive.Root>
  );
}
