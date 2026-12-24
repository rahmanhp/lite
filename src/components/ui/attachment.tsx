"use client";

import {
  ArrowClockwiseStrokeIcon,
  CancelStrokeIcon,
  FileTextStrokeIcon,
  ImageStrokeIcon,
  WarningCircleStrokeIcon,
} from "@liteds/icons-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

export type AttachmentStatus = "ready" | "uploading" | "error";

const LABELS = {
  image: "Image",
  uploading: (progress?: number) => (progress === undefined ? "Uploading" : `Uploading ${Math.round(progress)}%`),
  uploaded: (name: string) => `${name} uploaded`,
  error: "Upload failed",
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Try ${name} again`,
};

export type AttachmentProps = Omit<ComponentProps<"div">, "children"> & {
  /** File name. A long one is cut in the middle, so the extension stays visible. */
  name: string;
  /** The kind of file in words, such as "PDF". Taken from the extension when left out. */
  type?: string;
  /** Size in bytes, shown as KB or MB. */
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Shows Remove when set. Leave it out once the message is sent. */
  onRemove?: () => void;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
};

const IMAGES = /\.(png|jpe?g|gif|webp|avif|svg|heic|bmp)$/i;

/** 1200000 as "1.2 MB", 840000 as "840 KB". */
function formatSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value >= 10 || unit < 2 ? Math.round(value) : Number(value.toFixed(1))} ${units[unit]}`;
}

/**
 * Figma `Web / Attachment`: a file or an image that goes with a message. 240px, radius lg, a 40px preview, then the
 * name and one line with the type and size or the state of the upload.
 */
export function Attachment({
  name,
  type,
  size,
  src,
  status = "ready",
  progress,
  onRemove,
  onRetry,
  labels,
  className,
  ...props
}: AttachmentProps) {
  const l = { ...LABELS, ...labels };
  const image = Boolean(src) || IMAGES.test(name);
  const dot = name.lastIndexOf(".");
  // The part that always stays visible: the extension and the two characters before it.
  const cut = dot > 0 ? Math.max(0, dot - 2) : name.length;
  const kind = type ?? (image ? l.image : dot > 0 ? name.slice(dot + 1).toUpperCase() : undefined);
  const failed = status === "error";
  const details = failed
    ? l.error
    : status === "uploading"
      ? l.uploading(progress)
      : [kind, size === undefined ? undefined : formatSize(size)].filter(Boolean).join(" · ");

  // Only an upload that was seen here is announced when it ends, not every file of an old message.
  const [uploaded, setUploaded] = useState(false);
  if (status === "uploading" && !uploaded) setUploaded(true);
  const news = failed ? `${name}, ${l.error}` : status === "ready" && uploaded ? l.uploaded(name) : "";
  const button =
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3.5";

  return (
    <div
      data-slot="attachment"
      data-status={status}
      role="group"
      aria-label={[name, details].filter(Boolean).join(", ")}
      className={cn(
        "flex w-60 max-w-full animate-spring-in items-center gap-2.5 rounded-lg border bg-bg p-2",
        failed ? "border-danger" : "border-line",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5",
          failed
            ? "bg-danger-subtle text-danger"
            : image && status === "ready"
              ? "bg-primary-subtle text-link"
              : "bg-muted text-fg-muted",
        )}
      >
        {status === "uploading" ? (
          <Spinner size={20} className="[&_circle]:stroke-line-strong" />
        ) : failed ? (
          <WarningCircleStrokeIcon />
        ) : src ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local preview (blob or data URL), in any framework
          <img src={src} alt="" className="size-full object-cover" />
        ) : image ? (
          <ImageStrokeIcon />
        ) : (
          <FileTextStrokeIcon />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span title={name} className="flex text-small font-medium text-fg">
          <span className="truncate">{name.slice(0, cut)}</span>
          <span className="shrink-0">{name.slice(cut)}</span>
        </span>
        {details && <span className={cn("truncate text-caption", failed ? "text-danger" : "text-fg-muted")}>{details}</span>}
      </span>
      {failed && onRetry && (
        <button type="button" aria-label={l.retry(name)} onClick={onRetry} className={button}>
          <ArrowClockwiseStrokeIcon aria-hidden="true" />
        </button>
      )}
      {onRemove && (
        <button type="button" data-slot="attachment-remove" aria-label={l.remove(name)} onClick={onRemove} className={button}>
          <CancelStrokeIcon aria-hidden="true" />
        </button>
      )}
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}
