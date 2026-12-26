/** @jsxImportSource preact */
import { checkStrokeIcon } from "@liteds/icons";
import { type KeyboardEvent, useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { useId } from "@/lib/id";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { LABELS } from "./clarifying-question";

const CheckStrokeIcon = createIcon(checkStrokeIcon);

export type ClarifyingQuestionProps = Omit<ComponentProps<"form">, "onSubmit" | "children"> & {
  question: string;
  /** Two to four ready answers, the recommended one first. */
  answers: string[];
  /** More than one answer can be on. */
  multiple?: boolean;
  /** The answer that was given. Leave it out to let the card keep it; an empty list means it was skipped. */
  answer?: string[];
  onSend?: (answers: string[]) => void;
  /** Shows Skip when set: the assistant chooses. */
  onSkip?: () => void;
  labels?: Partial<typeof LABELS>;
};
/**
 * Figma `Web / Clarifying Question`: a question with ready answers, as radio buttons or checkboxes in 36px rows. The
 * number keys pick an answer while the group has focus and Enter sends it; then only the answer stays.
 */
export function ClarifyingQuestion({
  question,
  answers,
  multiple = false,
  answer,
  onSend,
  onSkip,
  labels,
  className,
  ...props
}: ClarifyingQuestionProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [given, setGiven] = useState<string[] | null>(null);
  const final = answer ?? given;
  const done = final !== null && final !== undefined;
  // The answers go away once one is sent: keep the focus on the card instead of losing it.
  useEffect(() => {
    if (given) form.current?.focus({ preventScroll: true });
  }, [given]);

  const pick = (value: string) =>
    setChosen((now) => {
      if (!multiple) return [value];
      return now.includes(value) ? now.filter((v) => v !== value) : answers.filter((v) => v === value || now.includes(v));
    });
  const send = () => {
    if (done || chosen.length === 0) return;
    setGiven(chosen);
    onSend?.(chosen);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      send();
      return;
    }
    const index = Number(event.key) - 1;
    if (!/^[1-9]$/.test(event.key) || index >= answers.length) return;
    event.preventDefault();
    pick(answers[index]);
    event.currentTarget.querySelectorAll("input")[index]?.focus();
  };

  return (
    <form
      ref={form}
      data-slot="clarifying-question"
      tabIndex={-1}
      aria-labelledby={`${id}-question`}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
      {...props}
    >
      <p id={`${id}-question`} className="text-small font-medium text-fg">
        {question}
      </p>
      {done ? (
        <p className="flex items-center gap-2 text-small text-fg-muted">
          {final.length > 0 && <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-success" />}
          {final.length > 0 ? final.join(", ") : l.skipped}
        </p>
      ) : (
        <>
          <div
            role={multiple ? "group" : "radiogroup"}
            aria-labelledby={`${id}-question`}
            onKeyDown={onKeyDown}
            className="flex flex-col gap-1.5"
          >
            {answers.map((text, i) => {
              const on = chosen.includes(text);
              return (
                <label
                  key={text}
                  className={cn(
                    "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-small text-fg transition-colors duration-(--duration-fast) has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
                    on ? "border-primary bg-primary-subtle" : "border-line hover:bg-muted",
                  )}
                >
                  <input
                    type={multiple ? "checkbox" : "radio"}
                    name={`${id}-answer`}
                    value={text}
                    checked={on}
                    onChange={() => pick(text)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4.5 shrink-0 items-center justify-center rounded-sm text-caption text-fg-muted tabular-nums",
                      on ? "bg-bg" : "bg-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">{text}</span>
                  {on && <CheckStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-link" />}
                </label>
              );
            })}
          </div>
          <div className={cn("flex gap-2", onSkip ? "justify-between" : "justify-end")}>
            {onSkip && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setGiven([]);
                  onSkip();
                }}
              >
                {l.skip}
              </Button>
            )}
            <Button size="sm" type="submit" disabled={chosen.length === 0}>
              {l.send}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
