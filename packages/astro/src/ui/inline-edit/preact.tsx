/** @jsxImportSource preact */
import { pencilStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { useControlled } from "../input-utils/preact";
import { Spinner } from "../spinner/preact";
import { LABELS } from "./inline-edit";

const PencilStrokeIcon = createIcon(pencilStrokeIcon);

export type InlineEditProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** What the text is, such as "Project name". Names the button and the field. */
  label: string;
  value?: string;
  defaultValue?: string;
  /** Called with the new text by Enter or when the field loses focus. While a promise runs the field waits; if it fails, the field stays open. */
  onSave?: (value: string) => void | Promise<unknown>;
  /** Shown while there is no text. */
  placeholder?: string;
  /** An empty text is not saved: the old one comes back. */
  required?: boolean;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};
/**
 * Text that turns into a field when people press it. Enter or a click elsewhere saves, Escape brings the old text
 * back. It takes the type style around it, so a heading stays a heading while it is edited.
 */
export function InlineEdit({
  label,
  value: valueProp,
  defaultValue = "",
  onSave,
  placeholder,
  required = false,
  disabled = false,
  labels,
  className,
  ...props
}: InlineEditProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const button = useRef<HTMLButtonElement>(null);
  const editing = draft !== null;

  const close = (refocus: boolean) => {
    setDraft(null);
    setStatus("idle");
    // The button comes back in the next frame.
    if (refocus) requestAnimationFrame(() => button.current?.focus());
  };
  const save = async (refocus: boolean) => {
    if (draft === null || status === "saving") return;
    const next = draft.trim();
    if (next === value || (required && next === "")) return close(refocus);
    try {
      const result = onSave?.(next);
      if (result instanceof Promise) {
        setStatus("saving");
        await result;
      }
      setValue(next);
      close(refocus);
    } catch {
      setStatus("error");
    }
  };

  const box = "-mx-2 rounded-md border px-2 py-1";
  return (
    <div data-slot="inline-edit" className={cn("flex min-w-0 flex-col gap-1", className)} {...props}>
      {editing ? (
        <span className="relative flex">
          <input
            autoFocus
            aria-label={label}
            aria-invalid={status === "error" || undefined}
            aria-describedby={status === "error" ? `${id}-error` : undefined}
            readOnly={status === "saving"}
            value={draft}
            placeholder={placeholder}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onBlur={() => save(false)}
            onKeyDown={(event) => {
              if (event.isComposing) return;
              if (event.key === "Enter") {
                event.preventDefault();
                save(true);
              } else if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                close(true);
              }
            }}
            className={cn(
              box,
              "w-[calc(100%+1rem)] min-w-0 border-link bg-bg ring-1 ring-link outline-none placeholder:text-fg-subtle aria-invalid:border-danger aria-invalid:ring-danger",
              status === "saving" && "pr-9 text-fg-muted",
            )}
          />
          {status === "saving" && <Spinner size={16} label={l.saving} className="absolute top-1/2 right-1 -mt-2" />}
        </span>
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled}
          onClick={() => setDraft(value)}
          className={cn(
            box,
            "group/edit flex max-w-[calc(100%+1rem)] min-w-0 cursor-text items-center gap-2 self-start border-transparent text-left transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent",
          )}
        >
          <span className="sr-only">{l.edit.replace("{name}", label)}, </span>
          <span className={cn("truncate", !value && "text-fg-muted")}>{value || placeholder}</span>
          {!disabled && (
            <PencilStrokeIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100"
            />
          )}
        </button>
      )}
      <p id={`${id}-error`} role="status" className="text-caption font-regular text-danger empty:hidden">
        {status === "error" ? l.error : ""}
      </p>
    </div>
  );
}
