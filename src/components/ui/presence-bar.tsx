"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Button } from "./button";
import { personColors, type PersonColor } from "./data-utils";
import { fill } from "./input-utils";
import { initialsOf, type PickablePerson } from "./people-picker";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const LABELS = { here: "{count} people here", oneHere: "1 person here", you: "You", active: "Active", idle: "Away", follow: "Follow", following: "Stop following" };

export type PresentPerson = PickablePerson & {
  /** The ring around the picture, the same as the person's cursor. */
  color?: PersonColor;
  /** `idle` people are still here but do nothing: their picture fades. */
  state?: "active" | "idle";
  /** The person who looks. */
  you?: boolean;
};

export type PresenceBarProps = Omit<ComponentProps<"button">, "children" | "value"> & {
  people: PresentPerson[];
  /** Pictures shown; the rest is a number. */
  max?: number;
  /** The person whose view is followed, by id. */
  following?: string | null;
  /** Adds a Follow button for each person in the list. */
  onFollow?: (id: string | null) => void;
  labels?: Partial<typeof LABELS>;
};

const COLORS = Object.keys(personColors) as PersonColor[];
/** People without a color get one by their place. */
const colorOf = (person: PresentPerson, i: number) => personColors[person.color ?? COLORS[i % COLORS.length]];

/** Who has the same page open. Press the pictures for the names, and to follow someone. */
export function PresenceBar({ people, max = 4, following = null, onFollow, labels, className, ...props }: PresenceBarProps) {
  const l = { ...LABELS, ...labels };
  const shown = people.slice(0, people.length > max ? max - 1 : max);
  const rest = people.length - shown.length;
  const here = people.length === 1 ? l.oneHere : fill(l.here, { count: people.length });
  const picture = (person: PresentPerson, i: number, className?: string) => (
    <span
      key={person.id}
      style={{ boxShadow: `0 0 0 2px ${colorOf(person, i)}` }}
      className={cn("relative flex size-7 animate-spring-in rounded-full bg-bg", person.id === following && "outline-2 outline-offset-3 outline-link", className)}
    >
      <Avatar aria-hidden="true" className={cn("size-7 border-2 border-bg text-caption-sm font-semibold", person.state === "idle" && "grayscale *:bg-muted *:text-fg-muted")}>
        {person.src && <AvatarImage src={person.src} alt="" />}
        <AvatarFallback>{initialsOf(person.name)}</AvatarFallback>
      </Avatar>
    </span>
  );
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" data-slot="presence-bar" className={cn("relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-1.5 transition-colors hover:bg-muted", className)} {...props}>
          <span className="sr-only">{here}</span>
          {shown.map((person, i) => picture(person, i))}
          {rest > 0 && <span aria-hidden="true" className="flex h-7 min-w-7 items-center justify-center rounded-full bg-muted px-1.5 text-caption font-semibold text-fg-muted tabular-nums">+{rest}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={here} collisionPadding={8} className="w-72 gap-1 p-2">
        <p className="px-2 py-1 text-caption font-medium text-fg-muted">{here}</p>
        <ul role="list" className="flex max-h-72 flex-col overflow-y-auto">
          {people.map((person, i) => (
            <li key={person.id} className="flex min-h-12 items-center gap-3 rounded-md px-2">
              {picture(person, i, "shrink-0")}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-small font-medium text-fg">
                  {person.name}
                  {person.you && <span className="font-regular text-fg-muted"> ({l.you})</span>}
                </span>
                <span className="truncate text-caption text-fg-muted">{[person.state === "idle" ? l.idle : l.active, person.detail].filter(Boolean).join(" · ")}</span>
              </span>
              {onFollow && !person.you && (
                <Button
                  size="sm"
                  variant={person.id === following ? "secondary" : "ghost"}
                  aria-label={`${person.id === following ? l.following : l.follow}: ${person.name}`}
                  onClick={() => onFollow(person.id === following ? null : person.id)}
                >
                  {person.id === following ? l.following : l.follow}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
