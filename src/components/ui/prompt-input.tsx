"use client";

import { ArrowUpStrokeIcon, MicrophoneStrokeIcon, PlusStrokeIcon, StopSolidIcon } from "@liteds/icons-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Attachment, type AttachmentStatus } from "./attachment";
import { IconButton } from "./icon-button";

const LABELS = {
  field: "Message",
  placeholder: "Ask anything",
  add: "Add files",
  voice: "Voice",
  send: "Send",
  stop: "Stop",
};

export type PromptFile = {
  id: string;
  name: string;
  size?: number;
  /** Image to show as the thumbnail. */
  src?: string;
  /** Send stays off until every file is `ready`. */
  status?: AttachmentStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** The picked file, for the upload. */
  file?: File;
};

export type PromptInputProps = Omit<ComponentProps<"form">, "onSubmit" | "children" | "onPaste" | "onDrop"> & {
  /** The text. Clear it yourself once the message is really sent. */
  value: string;
  onValueChange: (value: string) => void;
  files?: PromptFile[];
  /** Shows Add, and accepts dropped and pasted files. Called with the whole list after a change. */
  onFilesChange?: (files: PromptFile[]) => void;
  /** Called by Try again on a file that failed. */
  onFileRetry?: (file: PromptFile) => void;
  /** File types for the picker, such as "image/*,.pdf". */
  accept?: string;
  /** `writing` turns Send into Stop. People can already type the next message. */
  status?: "ready" | "writing";
  onSend?: () => void;
  onStop?: () => void;
  /** Shows Voice when set. */
  onVoice?: () => void;
  /** More controls after Add, such as Model Picker or Context Meter. */
  toolbar?: ReactNode;
  /** One line under the field, such as why the message cannot be sent. */
  message?: ReactNode;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** Eight lines of Body/Small (20px); then the text scrolls. */
const MAX_HEIGHT = 160;
let count = 0;

/**
 * Figma `Web / Prompt Input`: the field where people write to the assistant. Radius xl, `line-strong` border, a 2px
 * `ring` around the whole field on focus. Enter sends, Shift+Enter starts a new line, Escape stops a reply.
 */
export function PromptInput({
  value,
  onValueChange,
  files = [],
  onFilesChange,
  onFileRetry,
  accept,
  status = "ready",
  onSend,
  onStop,
  onVoice,
  toolbar,
  message,
  disabled = false,
  labels,
  className,
  ...props
}: PromptInputProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const removed = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const writing = status === "writing";
  const canSend =
    !disabled &&
    !writing &&
    (value.trim() !== "" || files.length > 0) &&
    files.every((file) => (file.status ?? "ready") === "ready");

  // The field grows with the text: from the height it has now to the height it needs.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    const from = el.offsetHeight;
    el.style.height = "auto";
    const to = Math.min(el.scrollHeight, MAX_HEIGHT);
    if (!to) return;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
    el.style.height = `${from}px`;
    void el.offsetHeight;
    el.style.height = `${to}px`;
  }, [value]);

  // After Remove, the focus goes to the next file, or to the field when none is left.
  useEffect(() => {
    if (removed.current === null) return;
    const buttons = list.current?.querySelectorAll<HTMLElement>("[data-slot=attachment-remove]");
    const next = buttons?.length ? buttons[Math.min(removed.current, buttons.length - 1)] : field.current;
    removed.current = null;
    next?.focus();
  }, [files.length]);

  const add = (picked: FileList | null) => {
    if (!picked?.length || disabled) return;
    const added = Array.from(picked, (file) => {
      count += 1;
      return { id: `${id}${count}`, name: file.name, size: file.size, file };
    });
    onFilesChange?.([...files, ...added]);
    field.current?.focus();
  };
  const send = () => {
    if (!canSend) return;
    onSend?.();
    field.current?.focus();
  };
  const stop = () => {
    onStop?.();
    field.current?.focus();
  };
  const dropsFiles = (transfer: DataTransfer) => Boolean(onFilesChange) && transfer.types.includes("Files");

  return (
    <form
      data-slot="prompt-input"
      data-dragging={dragging || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      onDragOver={(event) => {
        if (!dropsFiles(event.dataTransfer)) return;
        event.preventDefault();
        setDragging(!disabled);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        setDragging(false);
        if (!dropsFiles(event.dataTransfer)) return;
        event.preventDefault();
        add(event.dataTransfer.files);
      }}
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    >
      <div
        // A press on the empty space around the text goes to the field, as in a real text box.
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          field.current?.focus();
        }}
        className={cn(
          "flex cursor-text flex-col gap-2.5 rounded-xl border border-line-strong bg-bg p-3 transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring",
          dragging && "border-link bg-primary-subtle",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {files.length > 0 && (
          <div ref={list} className="flex cursor-default flex-wrap gap-2">
            {files.map((file, i) => (
              <Attachment
                key={file.id}
                name={file.name}
                size={file.size}
                src={file.src}
                status={file.status}
                progress={file.progress}
                onRetry={onFileRetry && (() => onFileRetry(file))}
                onRemove={
                  onFilesChange &&
                  (() => {
                    removed.current = i;
                    onFilesChange(files.filter((other) => other.id !== file.id));
                  })
                }
              />
            ))}
          </div>
        )}
        <textarea
          ref={field}
          rows={1}
          value={value}
          disabled={disabled}
          aria-label={l.field}
          aria-describedby={message ? `${id}-message` : undefined}
          placeholder={l.placeholder}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            // While an input method is composing (Japanese, Chinese…), Enter picks a word: it must not send.
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send();
            } else if (event.key === "Escape" && writing) {
              event.preventDefault();
              stop();
            }
          }}
          onPaste={(event) => {
            if (!onFilesChange || event.clipboardData.files.length === 0) return;
            event.preventDefault();
            add(event.clipboardData.files);
          }}
          className="block w-full resize-none bg-transparent px-1 text-small text-fg transition-[height] duration-(--duration-spring-snappy) ease-spring-snappy outline-none placeholder:text-fg-subtle"
        />
        <div className="flex cursor-default items-center gap-1">
          {onFilesChange && (
            <>
              <IconButton size="sm" aria-label={l.add} disabled={disabled} className="text-fg-muted" onClick={() => picker.current?.click()}>
                <PlusStrokeIcon />
              </IconButton>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept={accept}
                onChange={(event) => {
                  add(event.target.files);
                  event.target.value = "";
                }}
              />
            </>
          )}
          <div className="flex min-w-0 flex-1 items-center gap-1">{toolbar}</div>
          {onVoice && (
            <IconButton size="sm" aria-label={l.voice} disabled={disabled} className="text-fg-muted" onClick={onVoice}>
              <MicrophoneStrokeIcon />
            </IconButton>
          )}
          {writing ? (
            <IconButton size="sm" aria-label={l.stop} onClick={stop} className="rounded-full bg-inverse text-bg hover:bg-inverse/90">
              <StopSolidIcon />
            </IconButton>
          ) : (
            <IconButton
              size="sm"
              variant="primary"
              type="submit"
              aria-label={l.send}
              disabled={!canSend}
              className="rounded-full disabled:bg-muted disabled:text-fg-subtle disabled:opacity-100"
            >
              <ArrowUpStrokeIcon />
            </IconButton>
          )}
        </div>
      </div>
      <p id={`${id}-message`} role="status" className="px-1 text-caption text-fg-muted empty:hidden">
        {message}
      </p>
    </form>
  );
}
