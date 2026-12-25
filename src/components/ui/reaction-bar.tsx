"use client";

import { DotsThreeHorizontalStrokeIcon, SmileyStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { EmojiPicker } from "./emoji-picker";
import { fill, useControlled } from "./input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const LABELS = { reactions: "Reactions", add: "Add a reaction", more: "More emoji", one: "{emoji} 1 person", many: "{emoji} {count} people", who: "{emoji} {names}", you: "You" };

export type Reaction = {
  emoji: string;
  /** Everyone who chose it, this person too. */
  count: number;
  /** This person chose it. */
  mine?: boolean;
  /** Names of the others, shown when people point at it. */
  people?: string[];
};

export type ReactionBarProps = Omit<ComponentProps<"div">, "children" | "onChange" | "defaultValue"> & {
  value?: Reaction[];
  defaultValue?: Reaction[];
  onValueChange?: (value: Reaction[]) => void;
  /** The emoji offered first. The button after them opens all emoji. */
  quick?: string[];
  /** Only the reactions that are there, without the button to add one. */
  canAdd?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** Emoji under a message or a post. Press one to join or to take yours back. */
export function ReactionBar({ value: valueProp, defaultValue = [], onValueChange, quick = ["👍", "❤️", "😂", "🎉", "👀"], canAdd = true, labels, className, ...props }: ReactionBarProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);

  const toggle = (emoji: string) => {
    const old = value.find((item) => item.emoji === emoji);
    if (!old) return setValue([...value, { emoji, count: 1, mine: true }]);
    const count = old.count + (old.mine ? -1 : 1);
    setValue(count === 0 ? value.filter((item) => item !== old) : value.map((item) => (item === old ? { ...old, count, mine: !old.mine } : item)));
  };
  const choose = (emoji: string) => {
    // Choosing one again in the panel keeps it: people expect "add" to add.
    if (!value.find((item) => item.emoji === emoji)?.mine) toggle(emoji);
    setOpen(false);
  };
  const who = (reaction: Reaction) => {
    const names = [...(reaction.mine ? [l.you] : []), ...(reaction.people ?? [])];
    if (names.length === reaction.count) return fill(l.who, { emoji: reaction.emoji, names: names.join(", ") });
    return fill(reaction.count === 1 ? l.one : l.many, { emoji: reaction.emoji, count: reaction.count });
  };

  return (
    <div data-slot="reaction-bar" role="group" aria-label={l.reactions} className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      {value.map((reaction) => (
        <button
          key={reaction.emoji}
          type="button"
          aria-pressed={reaction.mine ?? false}
          title={who(reaction)}
          onClick={() => toggle(reaction.emoji)}
          className={cn(
            "relative inline-flex h-7 animate-spring-in cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-caption font-medium tabular-nums transition-colors select-none active:scale-95",
            reaction.mine ? "border-primary bg-primary-subtle text-link" : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg",
          )}
        >
          <span className="sr-only">{who(reaction)}</span>
          <span aria-hidden="true" className="text-small leading-none">
            {reaction.emoji}
          </span>
          {/* A new number slides in. */}
          <span key={reaction.count} aria-hidden="true" className="animate-message-in">
            {reaction.count}
          </span>
        </button>
      ))}
      {canAdd && (
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) setAll(false);
          }}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={l.add}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-muted hover:text-fg data-[state=open]:bg-muted"
            >
              <SmileyStrokeIcon aria-hidden="true" className="size-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent aria-label={l.add} collisionPadding={8} className={all ? "w-auto p-0" : "w-auto flex-row items-center gap-0.5 rounded-full p-1"}>
            {all ? (
              <EmojiPicker onSelect={choose} />
            ) : (
              <>
                {quick.map((emoji) => (
                  <button key={emoji} type="button" aria-label={emoji} onClick={() => choose(emoji)} className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-h4 leading-none transition-transform hover:scale-120 hover:bg-muted">
                    {emoji}
                  </button>
                ))}
                <button type="button" aria-label={l.more} onClick={() => setAll(true)} className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-muted hover:text-fg">
                  <DotsThreeHorizontalStrokeIcon aria-hidden="true" className="size-5" />
                </button>
              </>
            )}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
