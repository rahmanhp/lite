"use client";

import { ArrowCounterClockwiseStrokeIcon, TagStrokeIcon } from "@liteds/icons-react";
import { useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { useControlled } from "./input-utils";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Switch } from "./switch";

const LABELS = { history: "Version history", current: "Current", named: "Only named versions", restore: "Restore this version", none: "No named versions yet" };

export type Version = {
  id: string;
  /** As people read it: "9:41 AM". */
  time: string;
  dateTime?: string;
  /** Versions with the same day sit under one heading. */
  day?: string;
  authors: PickablePerson[];
  /** A name someone gave it, such as "Sent to the client". */
  name?: string;
  /** What changed, in a few words. */
  summary?: string;
};

export type VersionHistoryProps = Omit<ComponentProps<"section">, "children"> & {
  /** Newest first. The first one is the current version. */
  versions: Version[];
  /** The version in view, by id. Show it next to the list. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Adds a button to the chosen version, unless it is the current one. */
  onRestore?: (version: Version) => void;
  labels?: Partial<typeof LABELS>;
};

/** Earlier versions of a document: who changed it and when. Choose one to look at it, then bring it back if it was better. */
export function VersionHistory({ versions, value: valueProp, defaultValue, onValueChange, onRestore, labels, className, ...props }: VersionHistoryProps) {
  const l = { ...LABELS, ...labels };
  const current = versions[0]?.id ?? "";
  const [value, setValue] = useControlled(valueProp, defaultValue ?? current, onValueChange);
  const [named, setNamed] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const shown = versions.filter((version) => !named || version.name);
  const groups: { day?: string; versions: Version[] }[] = [];
  for (const version of shown) {
    const last = groups[groups.length - 1];
    if (last && last.day === version.day) last.versions.push(version);
    else groups.push({ day: version.day, versions: [version] });
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const buttons = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-version]") ?? []);
    const at = buttons.indexOf(event.target as HTMLElement);
    if (!by || at < 0) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, at + by))].focus();
  };
  return (
    <section data-slot="version-history" aria-label={l.history} className={cn("flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
        <h3 className="text-small font-semibold text-fg">{l.history}</h3>
        <label className="flex cursor-pointer items-center gap-2 text-caption text-fg-muted">
          {l.named}
          <Switch checked={named} onCheckedChange={setNamed} />
        </label>
      </div>
      <div ref={list} onKeyDown={onKeyDown} className="flex max-h-96 flex-col gap-3 overflow-y-auto p-2">
        {shown.length === 0 && <p className="py-8 text-center text-small text-fg-muted">{l.none}</p>}
        {groups.map((group, g) => (
          <div key={group.day ?? g} className="flex flex-col gap-1">
            {group.day && <h4 className="px-2 pt-1 text-caption font-medium text-fg-muted">{group.day}</h4>}
            <ul role="list" className="flex flex-col gap-1">
              {group.versions.map((version) => {
                const chosen = version.id === value;
                const people = version.authors.map((author) => author.name).join(", ");
                return (
                  <li key={version.id} className={cn("rounded-md transition-colors", chosen ? "bg-primary-subtle" : "hover:bg-muted")}>
                    <button
                      type="button"
                      data-version=""
                      aria-current={chosen || undefined}
                      onClick={() => setValue(version.id)}
                      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-md p-2.5 text-left"
                    >
                      <span className="flex w-full items-center gap-2 text-small font-medium text-fg">
                        {version.name && <TagStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-link" />}
                        <span className="min-w-0 truncate">{version.name ?? version.time}</span>
                        {version.id === current && <Badge variant={chosen ? "default" : "secondary"}>{l.current}</Badge>}
                        {version.name && (
                          <time dateTime={version.dateTime} className="ml-auto shrink-0 text-caption font-regular text-fg-muted">
                            {version.time}
                          </time>
                        )}
                      </span>
                      {version.summary && <span className="text-caption text-fg-muted">{version.summary}</span>}
                      <span className="flex min-w-0 max-w-full items-center gap-1.5 text-caption text-fg-muted">
                        <span className="flex shrink-0 -space-x-1.5">
                          {version.authors.slice(0, 3).map((author) => (
                            <PersonAvatar key={author.id} person={author} className="size-5 ring-2 ring-bg" />
                          ))}
                        </span>
                        <span className="truncate">{people}</span>
                      </span>
                    </button>
                    {chosen && onRestore && version.id !== current && (
                      <div className="animate-fade-in px-2.5 pb-2.5">
                        <Button size="sm" variant="secondary" aria-label={`${l.restore}: ${version.name ?? version.time}`} onClick={() => onRestore(version)}>
                          <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
                          {l.restore}
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
