"use client";

import { SmileyStrokeIcon } from "@liteds/icons-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { InlineEdit } from "@/components/ui/inline-edit";
import { fill } from "@/components/ui/input-utils";
import { Keypad } from "@/components/ui/keypad";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { inputsDemo as c } from "@/content/inputs-demo";

/** Working demos of the input components that need more than plain props, for the docs pages and the component preview. */

/** The editor brings its own library, so only the page that shows it loads it. */
const RichTextEditor = dynamic(() => import("@/components/ui/rich-text-editor").then((module) => module.RichTextEditor), {
  ssr: false,
  loading: () => <div className="h-55 w-full rounded-md border border-line bg-bg" />,
});

export function RichTextEditorDemo({ empty = false, disabled = false }: { empty?: boolean; disabled?: boolean }) {
  return (
    <div className="w-full max-w-140 text-left">
      <RichTextEditor aria-label={c.editor.label} placeholder={c.editor.placeholder} defaultValue={empty ? "" : c.editor.html} disabled={disabled} />
    </div>
  );
}

/** A PIN that is checked after the last digit: a wrong one shakes and is emptied. */
export function KeypadDemo() {
  const [value, setValue] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "right">("idle");
  return (
    <div className="flex flex-col items-center gap-4">
      <p role="status" className="text-small text-fg-muted">
        {state === "wrong" ? c.keypad.wrong : state === "right" ? c.keypad.right : c.keypad.help}
      </p>
      <Keypad
        aria-label={c.keypad.label}
        length={4}
        value={value}
        invalid={state === "wrong"}
        onValueChange={(next) => {
          setValue(next);
          setState("idle");
        }}
        onComplete={(pin) => {
          if (pin === c.keypad.pin) return setState("right");
          setState("wrong");
          setTimeout(() => {
            setValue("");
            setState("idle");
          }, 1200);
        }}
      />
    </div>
  );
}

/** An amount typed with the keys, with its own display above them. */
export function AmountKeypadDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col items-center gap-4">
      <output className="text-h2 text-fg tabular-nums">{fill(c.keypad.amount, { amount: value || "0" })}</output>
      <Keypad aria-label={c.keypad.amountLabel} decimal value={value} onValueChange={(next) => next.length <= 8 && setValue(next)} />
    </div>
  );
}

export function FilterChipsDemo() {
  const [mine, setMine] = useState(true);
  const [late, setLate] = useState(false);
  const [status, setStatus] = useState<string[]>([]);
  const tasks = c.filters.tasks.filter((task) => (!mine || task.mine) && (!late || task.late) && (status.length === 0 || status.includes(task.status)));
  const clear = () => {
    setMine(false);
    setLate(false);
    setStatus([]);
  };
  return (
    <div className="flex w-full max-w-120 flex-col gap-3 text-left">
      <FilterChips aria-label={c.filters.label} onClear={mine || late || status.length > 0 ? clear : undefined}>
        <FilterChip pressed={mine} onPressedChange={setMine}>
          {c.filters.mine}
        </FilterChip>
        <FilterChip pressed={late} onPressedChange={setLate} count={c.filters.tasks.filter((task) => task.late).length}>
          {c.filters.late}
        </FilterChip>
        <FilterChipMenu label={c.filters.status} options={c.filters.statuses} value={status} onValueChange={setStatus} />
      </FilterChips>
      <p role="status" className="text-caption text-fg-muted">
        {fill(c.filters.results, { count: tasks.length })}
      </p>
      <ul role="list" className="flex min-h-40 flex-col divide-y divide-line rounded-lg border border-line bg-bg px-3">
        {tasks.map((task) => (
          <li key={task.title} className="flex h-10 animate-fade-in items-center text-small text-fg">
            {task.title}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `failing` answers with an error, to show what happens to the text then. */
export function InlineEditDemo({ failing = false, className }: { failing?: boolean; className?: string }) {
  return (
    <InlineEdit
      label={failing ? c.inlineEdit.failing : c.inlineEdit.label}
      defaultValue={failing ? c.inlineEdit.failingValue : c.inlineEdit.value}
      placeholder={c.inlineEdit.placeholder}
      required
      onSave={() => new Promise<void>((done, fail) => setTimeout(() => (failing ? fail(new Error("demo")) : done()), 700))}
      className={className}
    />
  );
}

/** A button that opens the picker, and the emoji that were picked. */
export function EmojiPickerDemo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div className="flex flex-col items-center gap-3">
      <p aria-live="polite" className="flex h-8 items-center gap-1 text-h4">
        {picked.length === 0 ? <span className="text-small font-regular text-fg-muted">{c.emoji.empty}</span> : picked.map((emoji, i) => <span key={`${emoji}${i}`} className="animate-spring-in">{emoji}</span>)}
      </p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="secondary">
            <SmileyStrokeIcon aria-hidden="true" />
            {c.emoji.add}
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label={c.emoji.label} align="center" collisionPadding={16} className="w-auto p-0">
          <EmojiPicker
            onSelect={(emoji) => {
              setPicked((now) => [...now, emoji].slice(-6));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** The panel on its own, always open. */
export function EmojiPanelDemo() {
  return <EmojiPicker onSelect={() => undefined} className="border border-line text-left" />;
}
