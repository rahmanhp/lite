/** @jsxImportSource preact */
import { checkCircleSolidIcon, checkStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { checkboxVariants } from "../checkbox/checkbox";
import { fill } from "../input-utils/input-utils";
import { useControlled } from "../input-utils/preact";
import { radioVariants } from "../radio-group/radio-group";
import { LABELS, type PollOption } from "./poll";

const CheckCircleSolidIcon = createIcon(checkCircleSolidIcon);
const CheckStrokeIcon = createIcon(checkStrokeIcon);

export type PollProps = Omit<ComponentProps<"form">, "onSubmit" | "defaultValue" | "onChange" | "children"> & {
  question: string;
  options: PollOption[];
  /** Ids this person voted for. An empty list shows the choices. */
  value?: string[];
  defaultValue?: string[];
  onVote?: (ids: string[]) => void;
  /** More than one answer can be chosen. */
  multiple?: boolean;
  /** Voting is over: only the results show. */
  closed?: boolean;
  /** Text after the number of votes, such as "2 days left". */
  note?: string;
  labels?: Partial<typeof LABELS>;
};
/** A question people vote on. After the vote, the answers turn into bars that grow to their share. */
export function Poll({
  question,
  options,
  value: valueProp,
  defaultValue = [],
  onVote,
  multiple = false,
  closed = false,
  note,
  labels,
  className,
  ...props
}: PollProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useControlled(valueProp, defaultValue, onVote);
  const [chosen, setChosen] = useState(value);
  const [changing, setChanging] = useState(false);
  const [voted, setVoted] = useState(false);
  const results = closed || (value.length > 0 && !changing);
  const counts = options.map((option) => option.votes + (value.includes(option.id) ? 1 : 0));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const most = Math.max(...counts);

  // The Vote button goes away once it is pressed: keep the focus on the poll instead of losing it.
  useEffect(() => {
    if (voted) form.current?.focus({ preventScroll: true });
  }, [voted]);

  return (
    <form
      ref={form}
      data-slot="poll"
      tabIndex={-1}
      aria-labelledby={`${id}-question`}
      onSubmit={(event) => {
        event.preventDefault();
        if (chosen.length === 0) return;
        setValue(chosen);
        setChanging(false);
        setVoted(true);
      }}
      className={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
      {...props}
    >
      <p id={`${id}-question`} className="text-body font-medium text-fg">
        {question}
      </p>
      {results ? (
        <ul role="list" className="flex flex-col gap-1.5">
          {options.map((option, i) => {
            const share = total === 0 ? 0 : Math.round((counts[i] / total) * 100);
            const mine = value.includes(option.id);
            return (
              <li key={option.id} className="relative flex min-h-10 items-center gap-2 overflow-hidden rounded-md bg-surface px-3 text-small text-fg">
                <span
                  aria-hidden="true"
                  style={{ width: `${share}%` }}
                  className={cn("absolute inset-y-0 left-0 animate-grow-x rounded-md transition-[width] duration-(--duration-slowest)", mine ? "bg-primary-subtle" : "bg-muted")}
                />
                <span className={cn("relative min-w-0 py-2", counts[i] === most && "font-medium")}>{option.label}</span>
                {mine && (
                  <span className="relative flex shrink-0 text-link">
                    <CheckCircleSolidIcon aria-hidden="true" className="size-4 animate-spring-in" />
                    <span className="sr-only">{l.yours}</span>
                  </span>
                )}
                <span className={cn("relative ml-auto shrink-0 tabular-nums", counts[i] === most ? "font-medium" : "text-fg-muted")}>{share}%</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div role={multiple ? "group" : "radiogroup"} aria-labelledby={`${id}-question`} className="flex flex-col gap-1.5">
          {options.map((option) => {
            const on = chosen.includes(option.id);
            return (
              <label
                key={option.id}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-small text-fg transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
                  on ? "border-primary bg-primary-subtle" : "border-line hover:bg-muted",
                )}
              >
                <input
                  type={multiple ? "checkbox" : "radio"}
                  name={`${id}-option`}
                  checked={on}
                  onChange={() => setChosen(multiple ? (on ? chosen.filter((other) => other !== option.id) : [...chosen, option.id]) : [option.id])}
                  className="sr-only"
                />
                <span aria-hidden="true" data-state={on ? "checked" : "unchecked"} className={multiple ? checkboxVariants() : radioVariants()}>
                  {on && (multiple ? <CheckStrokeIcon /> : <span className="animate-spring-in rounded-full bg-primary-fg" />)}
                </span>
                {option.label}
              </label>
            );
          })}
        </div>
      )}
      <div className="flex min-h-8 items-center justify-between gap-3">
        <p className="text-caption text-fg-muted">
          {[total === 1 ? l.oneVote : fill(l.votes, { count: total.toLocaleString("en-US") }), closed ? l.closed : note].filter(Boolean).join(" · ")}
        </p>
        {!results && (
          <Button key="vote" size="sm" type="submit" disabled={chosen.length === 0}>
            {l.vote}
          </Button>
        )}
        {results && !closed && (
          <Button
            key="change"
            size="sm"
            variant="ghost"
            onClick={() => {
              setChosen(value);
              setChanging(true);
              setVoted(false);
            }}
          >
            {l.change}
          </Button>
        )}
      </div>
    </form>
  );
}
