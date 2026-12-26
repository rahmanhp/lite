/** @jsxImportSource preact */
import { cancelStrokeIcon } from "@liteds/icons";
import { type KeyboardEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { fieldBox, fieldText, fill } from "../input-utils/input-utils";
import { type FieldInputProps, useControlled } from "../input-utils/preact";
import { LABELS } from "./tag-input";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);

export type TagChipProps = Omit<ComponentProps<"li">, "onKeyDown"> & {
  /** Picture before the text, such as an avatar. */
  leading?: Content;
  invalid?: boolean;
  /** Shows the remove button when set. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  /** Arrow keys and Backspace on the remove button. */
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
};
/** One value inside a field, with a button to remove it. Shared by Tag Input, People Picker and Mention Input. */
export function TagChip({ leading, invalid, onRemove, removeLabel, disabled, onKeyDown, className, children, ...props }: TagChipProps) {
  return (
    <li
      data-slot="tag-chip"
      className={cn(
        "flex h-6 max-w-full min-w-0 animate-spring-in items-center gap-1 rounded-sm bg-muted text-caption text-fg has-[button:focus-visible]:bg-primary-subtle",
        leading ? "pl-0.5" : "pl-2",
        (!onRemove || disabled) && "pr-2",
        disabled && "border border-line bg-transparent text-fg-muted",
        invalid && "bg-danger-subtle text-danger",
        className,
      )}
      {...props}
    >
      {leading}
      <span className="truncate">{children}</span>
      {onRemove && !disabled && (
        <button
          type="button"
          // Backspace and the arrow keys reach it from the field, so the tags don't add stops to the Tab order.
          tabIndex={-1}
          data-slot="tag-chip-remove"
          aria-label={removeLabel}
          onClick={onRemove}
          onKeyDown={onKeyDown}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-current opacity-70 hover:opacity-100 focus-visible:-outline-offset-2 focus-visible:opacity-100"
        >
          <CancelStrokeIcon aria-hidden="true" className="size-3" />
        </button>
      )}
    </li>
  );
}
/** Keys on a tag's remove button: arrows move, Backspace and Delete remove, any other text goes to the field. */
export function tagKeyDown(event: KeyboardEvent<HTMLButtonElement>, field: HTMLInputElement | null, remove: () => void) {
  const buttons = Array.from(event.currentTarget.closest("ul")?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]") ?? []);
  const at = buttons.indexOf(event.currentTarget);
  if (event.key === "ArrowLeft") buttons[Math.max(0, at - 1)]?.focus();
  else if (event.key === "ArrowRight") (buttons[at + 1] ?? field)?.focus();
  else if (event.key === "Backspace" || event.key === "Delete") {
    (buttons[at - 1] ?? field)?.focus();
    remove();
  } else return;
  event.preventDefault();
}
export type TagInputProps = Omit<FieldInputProps, "max" | "pattern"> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  /** The most tags the field takes. */
  max?: number;
  /** A regular expression every tag should match, such as an email address. Tags that don't are shown as errors. */
  pattern?: string;
  labels?: Partial<typeof LABELS>;
};
/**
 * Several short values in one field. Enter or a comma adds what was typed, a pasted list becomes many tags, and
 * Backspace in the empty field goes back to the last tag.
 */
export function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max = Infinity,
  pattern,
  labels,
  className,
  disabled,
  placeholder,
  name,
  onBlur,
  onKeyDown,
  onPaste,
  ...props
}: TagInputProps) {
  const l = { ...LABELS, ...labels };
  const [tags, setTags] = useControlled(valueProp, defaultValue, onValueChange);
  const [text, setText] = useState("");
  const [repeat, setRepeat] = useState<{ tag: string; count: number } | null>(null);
  const [said, setSaid] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const valid = (tag: string) => !pattern || new RegExp(pattern, "u").test(tag);

  const add = (raw: string) => {
    const next = [...tags];
    let twice = "";
    for (const part of raw.split(/[,;\n\t]/)) {
      const tag = part.trim();
      if (!tag || next.length >= max) continue;
      const same = next.find((other) => other.toLowerCase() === tag.toLowerCase());
      if (same) twice = same;
      else next.push(tag);
    }
    if (next.length > tags.length) {
      setTags(next);
      setSaid(fill(l.added, { tag: next.slice(tags.length).join(", ") }));
    } else if (twice) {
      setRepeat((now) => ({ tag: twice, count: (now?.count ?? 0) + 1 }));
      setSaid(fill(l.exists, { tag: twice }));
    }
    setText("");
  };
  const remove = (tag: string) => {
    setTags(tags.filter((other) => other !== tag));
    setSaid(fill(l.removed, { tag }));
  };

  return (
    <div
      data-slot="tag-input"
      onMouseDown={(event) => {
        if ((event.target as Element).closest("button, input")) return;
        event.preventDefault();
        field.current?.focus();
      }}
      className={cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", className)}
    >
      <ul role="list" aria-label={l.tags} className="contents">
        {tags.map((tag) => (
          <TagChip
            // A tag that is typed twice shakes: a new key starts the animation again.
            key={repeat?.tag === tag ? `${tag}-${repeat.count}` : tag}
            invalid={!valid(tag)}
            disabled={disabled}
            onRemove={() => {
              remove(tag);
              field.current?.focus();
            }}
            removeLabel={fill(l.remove, { tag })}
            onKeyDown={(event) => tagKeyDown(event, field.current, () => remove(tag))}
            className={cn(repeat?.tag === tag && "animate-shake")}
          >
            {tag}
          </TagChip>
        ))}
      </ul>
      <input
        ref={field}
        type="text"
        autoComplete="off"
        value={text}
        disabled={disabled}
        readOnly={tags.length >= max}
        placeholder={tags.length === 0 ? placeholder : undefined}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (/[,;]$/.test(next)) add(next);
          else setText(next);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          const pasted = event.clipboardData!.getData("text");
          if (event.defaultPrevented || !/[,;\n\t]/.test(pasted)) return;
          event.preventDefault();
          add(text + pasted);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.isComposing) return;
          if (event.key === "Enter" && text.trim()) {
            event.preventDefault();
            add(text);
          } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && text === "" && tags.length > 0) {
            event.preventDefault();
            const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
            buttons?.[buttons.length - 1]?.focus();
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (text.trim()) add(text);
        }}
        className={cn(fieldText, "h-6 w-auto min-w-20 flex-1 px-1.5")}
        {...props}
      />
      {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}
