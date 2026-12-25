"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useActiveOption, useControlled } from "./input-utils";
import { floatingPanel } from "./overlay-styles";
import { PersonOption, type PickablePerson } from "./people-picker";

const LABELS = { people: "People to mention" };

export type MentionInputProps = Omit<ComponentProps<"textarea">, "value" | "defaultValue" | "onChange" | "ref" | "children"> & {
  people: PickablePerson[];
  value?: string;
  defaultValue?: string;
  /** The text, and the ids of the people whose names are in it. */
  onValueChange?: (value: string, mentioned: string[]) => void;
  /** Called with what is typed after the @, to load others from a server. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Text box and the copy behind it: the same type, padding and wrapping, so the marks sit under the words. */
const TEXT = "col-start-1 row-start-1 w-full min-w-0 px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap";
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A text box where an @ opens a list of people. The names stand out in the text, the list opens at the caret, and the
 * field grows with what is written.
 */
export function MentionInput({
  people,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSearch,
  labels,
  rows = 3,
  disabled,
  className,
  onKeyDown: onKeyDownProp,
  onBlur,
  ...props
}: MentionInputProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setInner] = useControlled(valueProp, defaultValue);
  const [at, setAt] = useState<{ start: number; query: string } | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const caret = useRef<number | null>(null);

  // Longest names first, so "@Ayu Pratama" wins over "@Ayu".
  const names = people.map((person) => person.name).sort((a, b) => b.length - a.length);
  const pattern = names.length > 0 ? new RegExp(`@(?:${names.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null;
  const change = (next: string) => {
    setInner(next);
    const found = new Set(pattern ? next.match(pattern) : []);
    onValueChange?.(next, people.filter((person) => found.has(`@${person.name}`)).map((person) => person.id));
  };

  const query = at?.query.toLowerCase() ?? "";
  const options = at ? people.filter((person) => person.name.toLowerCase().split(/\s+/).some((word) => word.startsWith(query)) || person.name.toLowerCase().startsWith(query)) : [];
  const open = at !== null && options.length > 0;
  const pick = (index: number) => {
    if (!at) return;
    const before = `${value.slice(0, at.start)}@${options[index].name} `;
    caret.current = before.length;
    change(before + value.slice(at.start + 1 + at.query.length).replace(/^ /, ""));
    setAt(null);
  };
  const { active, setActive, onKeyDown } = useActiveOption(options.length, pick, list);

  useLayoutEffect(() => {
    if (caret.current === null) return;
    field.current?.focus();
    field.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  /** An @ at the start of a word, and up to two words after it, right before the caret. */
  const look = (text: string, end: number) => {
    const match = /(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’.-]*)?)$/u.exec(text.slice(0, end));
    const next = match ? { start: end - match[1].length - 1, query: match[1] } : null;
    if (next?.query !== at?.query || next?.start !== at?.start) {
      setAt(next);
      setActive(0);
      if (next) onSearch?.(next.query);
    }
  };

  // The copy of the text: names get a mark, and an empty span at the @ is where the list opens.
  const copy: ReactNode[] = [];
  let done = 0;
  const upTo = (end: number, key: string) => {
    if (at && at.start >= done && at.start < end) {
      copy.push(value.slice(done, at.start), <PopoverPrimitive.Anchor key={key} className="inline" asChild><span /></PopoverPrimitive.Anchor>, value.slice(at.start, end));
    } else copy.push(value.slice(done, end));
    done = end;
  };
  for (const match of pattern ? value.matchAll(pattern) : []) {
    upTo(match.index, `at-${match.index}`);
    copy.push(
      <mark key={match.index} className="rounded-sm bg-primary-subtle text-link">
        {match[0]}
      </mark>,
    );
    done = match.index + match[0].length;
  }
  upTo(value.length, "at-end");

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(next) => !next && setAt(null)}>
      <div
        data-slot="mention-input"
        style={{ minHeight: `calc(${rows} * 1.25rem + 1.125rem)` }}
        className={cn(
          "grid w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[textarea:focus-visible]:border-link has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[textarea:disabled]:bg-muted has-[textarea:disabled]:text-fg-subtle",
          className,
        )}
      >
        <div aria-hidden="true" className={cn(TEXT, "pointer-events-none")}>
          {copy}
          {/* A last empty line has a height only with something in it. */}
          {"\u200b"}
        </div>
        <textarea
          ref={field}
          rows={1}
          value={value}
          disabled={disabled}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={open && active >= 0 ? `${id}-${options[active].id}` : undefined}
          onChange={(event) => {
            change(event.target.value);
            look(event.target.value, event.target.selectionStart);
          }}
          onSelect={(event) => {
            const { selectionStart, selectionEnd } = event.currentTarget;
            if (at && selectionStart === selectionEnd) look(event.currentTarget.value, selectionEnd);
          }}
          onKeyDown={(event) => {
            onKeyDownProp?.(event);
            if (event.defaultPrevented || !open) return;
            if (event.key === "Tab") {
              event.preventDefault();
              pick(active);
            } else if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              setAt(null);
            } else onKeyDown(event);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setAt(null);
          }}
          // The copy behind draws the text; only the caret, the selection and the placeholder show here.
          className={cn(TEXT, "h-full resize-none overflow-hidden bg-transparent text-transparent caret-fg outline-none placeholder:text-fg-subtle")}
          {...props}
        />
      </div>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={l.people}
          align="start"
          side="bottom"
          sideOffset={6}
          collisionPadding={16}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          // The @ it hangs on is gone when it closes, so it leaves at once.
          className={cn(floatingPanel, "w-60 rounded-md data-[state=closed]:animate-none")}
        >
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={l.people} className="max-h-60 overflow-y-auto overscroll-contain p-1">
            {options.map((person, i) => (
              <PersonOption
                key={person.id}
                id={`${id}-${person.id}`}
                person={person}
                selected={false}
                active={i === active}
                onClick={() => pick(i)}
                onPointerMove={() => i !== active && setActive(i)}
              />
            ))}
          </ul>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
