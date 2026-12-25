"use client";

import { CheckStrokeIcon } from "@liteds/icons-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { fieldBox, fieldText, fill, useActiveOption, useControlled, type FieldInputProps } from "./input-utils";
import { floatingPanel, menuItem } from "./overlay-styles";
import { TagChip, tagKeyDown } from "./tag-input";

export type PickablePerson = {
  id: string;
  name: string;
  /** Second line, such as an email address or a team. */
  detail?: string;
  /** Picture. Without one, the initials are shown. */
  src?: string;
};

const LABELS = { people: "People", empty: "No one found", remove: "Remove {name}", added: "{name} added", removed: "{name} removed" };

export const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
};

/** A person's picture or initials next to their name. */
export function PersonAvatar({ person, className }: { person: PickablePerson; className?: string }) {
  return (
    <Avatar size={24} aria-hidden="true" className={className}>
      {person.src && <AvatarImage src={person.src} alt="" />}
      <AvatarFallback>{initialsOf(person.name)}</AvatarFallback>
    </Avatar>
  );
}

/** One person in a list of options: avatar, name and detail. Shared by People Picker and Mention Input. */
export function PersonOption({ person, selected, active, ...props }: { person: PickablePerson; selected: boolean; active: boolean; id: string; onClick: () => void; onPointerMove: () => void }) {
  return (
    <li role="option" aria-selected={selected} data-highlighted={active ? "" : undefined} className={cn(menuItem, "h-auto min-h-10 py-1")} {...props}>
      <PersonAvatar person={person} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{person.name}</span>
        {person.detail && <span className="truncate text-caption text-fg-muted">{person.detail}</span>}
      </span>
      {selected && <CheckStrokeIcon aria-hidden="true" className="text-fg!" />}
    </li>
  );
}

export type PeoplePickerProps = FieldInputProps & {
  people: PickablePerson[];
  /** Ids of the chosen people. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** The most people to choose. With 1, a new choice replaces the old one. */
  max?: number;
  /** Called while people type, to load others from a server. Set `people` to the result. */
  onSearch?: (query: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** People to assign, invite or share with: type a name, choose from the list, and each one becomes a tag with a picture. */
export function PeoplePicker({
  people,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max = Infinity,
  onSearch,
  labels,
  className,
  disabled,
  placeholder,
  name,
  onKeyDown: onKeyDownProp,
  ...props
}: PeoplePickerProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [said, setSaid] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // People who were chosen stay known after a search returns others.
  const [known, setKnown] = useState<Record<string, PickablePerson>>({});
  const find = (personId: string) => people.find((person) => person.id === personId) ?? known[personId];
  const chosen = value.flatMap((personId) => find(personId) ?? []);
  const words = query.trim().toLowerCase();
  const rows = people.filter((person) => `${person.name} ${person.detail ?? ""}`.toLowerCase().includes(words));

  const search = (text: string) => {
    setQuery(text);
    onSearch?.(text);
  };
  const remove = (person: PickablePerson) => {
    setValue(value.filter((other) => other !== person.id));
    setSaid(fill(l.removed, { name: person.name }));
  };
  const toggle = (index: number) => {
    const person = rows[index];
    if (value.includes(person.id)) remove(person);
    else {
      if (max > 1 && value.length >= max) return;
      setKnown((now) => ({ ...now, [person.id]: person }));
      setValue(max === 1 ? [person.id] : [...value, person.id]);
      setSaid(fill(l.added, { name: person.name }));
      if (value.length + 1 >= max) setOpen(false);
    }
    search("");
    field.current?.focus();
  };
  const { active, setActive, onKeyDown } = useActiveOption(rows.length, toggle, list);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={box}
          data-slot="people-picker"
          onMouseDown={(event) => {
            if (disabled || (event.target as Element).closest("button")) return;
            if (!(event.target as Element).closest("input")) event.preventDefault();
            field.current?.focus();
            setOpen(true);
          }}
          className={cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", className)}
        >
          <ul role="list" aria-label={l.people} className="contents">
            {chosen.map((person) => (
              <TagChip
                key={person.id}
                leading={<PersonAvatar person={person} className="size-5" />}
                disabled={disabled}
                onRemove={() => {
                  remove(person);
                  field.current?.focus();
                }}
                removeLabel={fill(l.remove, { name: person.name })}
                onKeyDown={(event) => tagKeyDown(event, field.current, () => remove(person))}
              >
                {person.name}
              </TagChip>
            ))}
          </ul>
          <input
            ref={field}
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={open ? `${id}-list` : undefined}
            aria-activedescendant={open && active >= 0 ? `${id}-${rows[active].id}` : undefined}
            autoComplete="off"
            value={query}
            disabled={disabled}
            placeholder={chosen.length === 0 ? placeholder : undefined}
            onChange={(event) => {
              search(event.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              onKeyDownProp?.(event);
              if (event.defaultPrevented) return;
              if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
                event.preventDefault();
                setOpen(true);
              } else if (open && onKeyDown(event)) return;
              else if ((event.key === "Backspace" || event.key === "ArrowLeft") && query === "" && chosen.length > 0) {
                event.preventDefault();
                const buttons = box.current?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
                buttons?.[buttons.length - 1]?.focus();
              } else if (event.key === "Tab") setOpen(false);
            }}
            className={cn(fieldText, "h-6 w-auto min-w-20 flex-1 px-1.5")}
            {...props}
          />
          {name && value.map((personId) => <input key={personId} type="hidden" name={name} value={personId} />)}
          <span role="status" className="sr-only">
            {said}
          </span>
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          aria-label={l.people}
          align="start"
          sideOffset={4}
          collisionPadding={16}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (box.current?.contains(event.target as Node)) event.preventDefault();
          }}
          // A press on an option keeps the focus in the field.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(floatingPanel, "w-(--radix-popover-trigger-width) min-w-56 rounded-md")}
        >
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={l.people} aria-multiselectable={max > 1} className={cn("max-h-60 overflow-y-auto overscroll-contain p-1", rows.length === 0 && "hidden")}>
            {rows.map((person, i) => (
              <PersonOption
                key={person.id}
                id={`${id}-${person.id}`}
                person={person}
                selected={value.includes(person.id)}
                active={i === active}
                onClick={() => toggle(i)}
                onPointerMove={() => i !== active && setActive(i)}
              />
            ))}
          </ul>
          <p role="status" className="px-3 py-6 text-center text-small text-fg-muted empty:hidden">
            {rows.length === 0 ? l.empty : ""}
          </p>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
