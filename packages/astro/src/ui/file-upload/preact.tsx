/** @jsxImportSource preact */
import { cancelStrokeIcon, fileStrokeIcon, uploadStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";

const UploadStrokeIcon = createIcon(uploadStrokeIcon);
const FileStrokeIcon = createIcon(fileStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export type FileUploadProps = Omit<ComponentProps<"input">, "type" | "children" | "title"> & {
  /** Main line, such as "Drop files here or browse". */
  title: Content;
  /** Accepted types and size, such as "PNG, JPG or PDF, up to 10 MB". */
  hint?: Content;
  onFiles?: (files: File[]) => void;
  /** Files being uploaded, under the drop area (FileUploadItem). */
  children?: Content;
  className?: string;
};
/**
 * Figma `Web / File Upload`: a dashed-feel drop area (`line-strong` border, radius lg) that also opens the file
 * picker; Drag over turns `primary-subtle` with a `link` border. Uses a real file input, so it works by keyboard.
 */
export function FileUpload({ title, hint, onFiles, children, className, disabled, id, ...props }: FileUploadProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [dragging, setDragging] = useState(false);
  return (
    <div data-slot="file-upload" className={cn("flex w-full flex-col gap-2", className)}>
      <label
        htmlFor={inputId}
        data-dragging={dragging || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) onFiles?.(Array.from(event.dataTransfer!.files));
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-line-strong bg-bg px-6 py-7 text-center transition-colors hover:bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring data-[dragging]:border-link data-[dragging]:bg-primary-subtle",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-muted text-fg">
          <UploadStrokeIcon className="size-5" />
        </span>
        <span className="text-small font-medium text-fg">{title}</span>
        {hint && <span className="text-caption text-fg-muted">{hint}</span>}
        <input
          id={inputId}
          type="file"
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            onFiles?.(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
          {...props}
        />
      </label>
      {children}
    </div>
  );
}
export type FileUploadItemProps = ComponentProps<"div"> & {
  name: string;
  /** Size or status after the name, such as "2.4 MB". */
  detail?: string;
  /** 0 to 100 while uploading; leave out when done. */
  progress?: number;
  onRemove?: () => void;
  removeLabel?: string;
};
/** One file: icon, name and size, a 4px progress bar while uploading, and a remove button. */
export function FileUploadItem({ name, detail, progress, onRemove, removeLabel, className, ...props }: FileUploadItemProps) {
  return (
    <div
      data-slot="file-upload-item"
      className={cn("flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5", className)}
      {...props}
    >
      <FileStrokeIcon aria-hidden="true" className="size-4.5 shrink-0 text-fg-muted" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="truncate text-caption font-medium text-fg">
          {name}
          {detail && <span className="font-regular text-fg-muted"> · {detail}</span>}
        </p>
        {progress !== undefined && (
          <div
            role="progressbar"
            aria-label={name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="h-1 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:bg-muted hover:text-fg"
        >
          <CancelStrokeIcon aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}
