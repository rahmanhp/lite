/** @jsxImportSource preact */
import { basketballStrokeIcon, cakeStrokeIcon, carSimpleStrokeIcon, handWavingStrokeIcon, heartStrokeIcon, leafStrokeIcon, lightbulbStrokeIcon, magnifyingStrokeIcon, placeholderStrokeIcon, smileyStrokeIcon } from "@liteds/icons";
import { type KeyboardEvent, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon, type LiteIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { EMOJI_GROUPS, type EmojiGroup } from "../emoji-data/emoji-data";
import { fieldText } from "../input-utils/input-utils";
import { COLUMNS, LABELS } from "./emoji-picker";

const SmileyStrokeIcon = createIcon(smileyStrokeIcon);
const HandWavingStrokeIcon = createIcon(handWavingStrokeIcon);
const LeafStrokeIcon = createIcon(leafStrokeIcon);
const CakeStrokeIcon = createIcon(cakeStrokeIcon);
const BasketballStrokeIcon = createIcon(basketballStrokeIcon);
const CarSimpleStrokeIcon = createIcon(carSimpleStrokeIcon);
const LightbulbStrokeIcon = createIcon(lightbulbStrokeIcon);
const HeartStrokeIcon = createIcon(heartStrokeIcon);
const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);
const PlaceholderStrokeIcon = createIcon(placeholderStrokeIcon);

const ICONS: Record<string, LiteIcon> = {
  smileys: SmileyStrokeIcon,
  people: HandWavingStrokeIcon,
  nature: LeafStrokeIcon,
  food: CakeStrokeIcon,
  activities: BasketballStrokeIcon,
  travel: CarSimpleStrokeIcon,
  objects: LightbulbStrokeIcon,
  symbols: HeartStrokeIcon,
};
export type EmojiPickerProps = Omit<ComponentProps<"div">, "onSelect" | "children"> & {
  onSelect: (emoji: string) => void;
  /** Your own groups, or `EMOJI_GROUPS` with one of recent emoji in front. */
  groups?: EmojiGroup[];
  labels?: Partial<typeof LABELS>;
};
/**
 * Emoji in groups, with a search. The focus stays in the search field while the arrow keys move over the grid and
 * Enter picks, so people can type and choose without a mouse. Put it in a Popover to open it from a button.
 */
export function EmojiPicker({ onSelect, groups = EMOJI_GROUPS, labels, className, ...props }: EmojiPickerProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [group, setGroup] = useState(groups[0]?.id);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = groups.flatMap((g) => g.emojis).filter(({ name, words: more }) => words.every((word) => `${name} ${more ?? ""}`.includes(word)));
  const shown: EmojiGroup[] =
    words.length === 0 ? groups : found.length > 0 ? [{ id: "results", label: l.results, emojis: found.filter((e, i) => found.findIndex((o) => o.emoji === e.emoji) === i) }] : [];
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((sum, g) => sum + g.emojis.length, 0));
  const flat = shown.flatMap((g) => g.emojis);
  const current = flat[Math.min(active, flat.length - 1)];

  const move = (to: number) => {
    const next = Math.min(flat.length - 1, Math.max(0, to));
    setActive(next);
    const el = document.getElementById(`${id}-${next}`);
    const box = list.current;
    if (!el || !box) return;
    // Scroll the grid only, past the sticky heading of the group.
    const top = el.offsetTop - 28;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight + 4;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.isComposing || flat.length === 0) return;
    const g = starts.findLastIndex((start) => start <= active);
    const column = (active - starts[g]) % COLUMNS;
    const size = shown[g].emojis.length;
    if (event.key === "Enter") onSelect(current.emoji);
    else if (event.key === "ArrowRight") move(active + 1);
    else if (event.key === "ArrowLeft") move(active - 1);
    else if (event.key === "ArrowDown") {
      const next = active + COLUMNS;
      if (next < starts[g] + size) move(next);
      else if (Math.floor((active - starts[g]) / COLUMNS) < Math.floor((size - 1) / COLUMNS)) move(starts[g] + size - 1);
      else if (shown[g + 1]) move(Math.min(starts[g + 1] + column, starts[g + 1] + shown[g + 1].emojis.length - 1));
    } else if (event.key === "ArrowUp") {
      if (active - COLUMNS >= starts[g]) move(active - COLUMNS);
      else if (g > 0) {
        const last = shown[g - 1].emojis.length - 1;
        move(starts[g - 1] + Math.min(last, last - (last % COLUMNS) + column));
      }
    } else return;
    event.preventDefault();
  };

  return (
    <div data-slot="emoji-picker" className={cn("flex w-76 flex-col overflow-hidden rounded-lg bg-bg text-fg", className)} {...props}>
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3 text-small">
        <MagnifyingStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        <input
          ref={field}
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
          aria-activedescendant={current ? `${id}-${Math.min(active, flat.length - 1)}` : undefined}
          aria-label={l.search}
          placeholder={l.search}
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            setActive(0);
            if (list.current) list.current.scrollTop = 0;
          }}
          onKeyDown={onKeyDown}
          className={fieldText}
        />
      </div>
      {words.length === 0 && (
        <div role="group" aria-label={l.groups} className="flex shrink-0 justify-between border-b border-line px-2 py-1">
          {groups.map((g) => {
            const GroupIcon = ICONS[g.id] ?? PlaceholderStrokeIcon;
            return (
              <button
                key={g.id}
                type="button"
                aria-label={g.label}
                aria-pressed={g.id === group}
                onClick={() => {
                  const heading = document.getElementById(`${id}-${g.id}`)?.parentElement;
                  if (heading && list.current) list.current.scrollTop = heading.offsetTop;
                  setGroup(g.id);
                  setActive(starts[groups.indexOf(g)]);
                  field.current?.focus({ preventScroll: true });
                }}
                className={cn(
                  "flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors",
                  g.id === group ? "bg-primary-subtle text-link" : "text-fg-muted hover:bg-muted hover:text-fg",
                )}
              >
                <GroupIcon aria-hidden="true" className="size-4.5" />
              </button>
            );
          })}
        </div>
      )}
      <div
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={l.search}
        // Scrolling with a wheel or a finger moves the marked group along.
        onScroll={(event) => {
          if (words.length > 0) return;
          const box = event.currentTarget;
          const at = Array.from(box.children).findLastIndex((child) => (child as HTMLElement).offsetTop <= box.scrollTop + 8);
          if (groups[at] && groups[at].id !== group) setGroup(groups[at].id);
        }}
        className={cn("relative h-60 overflow-y-auto overscroll-contain px-2 pb-2", shown.length === 0 && "hidden")}
      >
        {shown.map((g, i) => (
          <div key={g.id} role="group" aria-labelledby={`${id}-${g.id}`}>
            <p id={`${id}-${g.id}`} className="sticky top-0 z-10 flex h-7 items-center bg-bg px-1 text-caption font-medium text-fg-muted">
              {g.label}
            </p>
            <div role="presentation" className="grid grid-cols-8">
              {g.emojis.map((item, j) => {
                const at = starts[i] + j;
                return (
                  <span
                    key={item.emoji}
                    id={`${id}-${at}`}
                    role="option"
                    aria-selected={at === active}
                    aria-label={item.name}
                    onPointerMove={() => at !== active && setActive(at)}
                    onClick={() => onSelect(item.emoji)}
                    className={cn("flex h-9 cursor-pointer items-center justify-center rounded-md text-h4 leading-none select-none active:scale-90", at === active && "bg-muted")}
                  >
                    {item.emoji}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {shown.length === 0 && (
        <p role="status" className="flex h-60 items-center justify-center text-small text-fg-muted">
          {l.empty}
        </p>
      )}
      <div aria-hidden="true" className="flex h-10 shrink-0 items-center gap-2 border-t border-line px-3 text-caption text-fg-muted">
        {current ? (
          <>
            <span className="text-h5 leading-none">{current.emoji}</span>
            <span className="truncate first-letter:uppercase">{current.name}</span>
          </>
        ) : (
          l.hint
        )}
      </div>
    </div>
  );
}
