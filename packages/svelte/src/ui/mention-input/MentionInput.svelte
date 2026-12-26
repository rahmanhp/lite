<script lang="ts">
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { useActiveOption } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { PersonOption } from "../people-picker";
  import { escape, LABELS, type MentionInputProps, TEXT } from "./mention-input";

  /**
   * A text box where an @ opens a list of people. The names stand out in the text, the list opens at the caret, and the
   * field grows with what is written.
   */
  let {
    people,
    defaultValue = "",
    onValueChange,
    onSearch,
    labels,
    rows = 3,
    disabled,
    class: className,
    onkeydown: onKeyDownProp,
    onblur,
    value = $bindable(defaultValue),
    ...rest
  }: MentionInputProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setInner = (next: string) => {
    value = next;
  };
  let at = $state.raw<{ start: number; query: string } | null>(null);
  let field = $state<HTMLTextAreaElement | null>(null);
  let list = $state<HTMLUListElement | null>(null);
  let caret: number | null = null;
  // Longest names first, so "@Ayu Pratama" wins over "@Ayu".
  const names = $derived(people.map((person) => person.name).sort((a, b) => b.length - a.length));
  const pattern = $derived(names.length > 0 ? new RegExp(`@(?:${names.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null);
  const change = (next: string) => {
    setInner(next);
    const found = new Set(pattern ? next.match(pattern) : []);
    onValueChange?.(
      next,
      people.filter((person) => found.has(`@${person.name}`)).map((person) => person.id),
    );
  };
  const query = $derived(at?.query.toLowerCase() ?? "");
  const options = $derived(
    at
      ? people.filter(
          (person) =>
            person.name
              .toLowerCase()
              .split(/\s+/)
              .some((word) => word.startsWith(query)) || person.name.toLowerCase().startsWith(query),
        )
      : [],
  );
  const open = $derived(at !== null && options.length > 0);
  const pick = (index: number) => {
    if (!at) return;
    const before = `${value.slice(0, at.start)}@${options[index].name} `;
    caret = before.length;
    change(before + value.slice(at.start + 1 + at.query.length).replace(/^ /, ""));
    at = null;
  };
  const option = useActiveOption(
    () => options.length,
    pick,
    () => list,
  );
  $effect(() => {
    void value;
    if (caret === null) return;
    field?.focus();
    field?.setSelectionRange(caret, caret);
    caret = null;
  });
  /** An @ at the start of a word, and up to two words after it, right before the caret. */
  const look = (text: string, end: number) => {
    const match = /(?:^|[\s(])@([\p{L}\p{N}'’.-]*(?: [\p{L}\p{N}'’.-]*)?)$/u.exec(text.slice(0, end));
    const next = match ? { start: end - match[1].length - 1, query: match[1] } : null;
    if (next?.query !== at?.query || next?.start !== at?.start) {
      at = next;
      option.setActive(0);
      if (next) onSearch?.(next.query);
    }
  };
  /** The copy of the text: names get a mark, and an empty span at the @ is where the list opens. */
  const copy = $derived.by(() => {
    const copy: ({ text: string } | { name: string } | { anchor: true })[] = [];
    let done = 0;
    const upTo = (end: number) => {
      if (at && at.start >= done && at.start < end) {
        copy.push({ text: value.slice(done, at.start) }, { anchor: true }, { text: value.slice(at.start, end) });
      } else copy.push({ text: value.slice(done, end) });
      done = end;
    };
    for (const match of pattern ? value.matchAll(pattern) : []) {
      upTo(match.index);
      copy.push({ name: match[0] });
      done = match.index + match[0].length;
    }
    upTo(value.length);
    return copy;
  });
  let anchor = $state<HTMLElement | null>(null);
</script>

<PopoverPrimitive.Root {open} onOpenChange={(next) => !next && (at = null)}>
  <div
    data-slot="mention-input"
    style:min-height={`calc(${rows} * 1.25rem + 1.125rem)`}
    class={cn(
      "grid w-full min-w-0 rounded-md border border-line bg-bg text-fg transition-colors hover:border-line-strong has-[textarea:focus-visible]:border-link has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-link has-[[aria-invalid=true]]:border-danger has-[textarea:disabled]:bg-muted has-[textarea:disabled]:text-fg-subtle",
      className,
    )}
  >
    <div aria-hidden="true" class={cn(TEXT, "pointer-events-none")}>
      <!-- A last empty line has a height only with something in it. -->
      {#each copy as part}{#if "text" in part}{part.text}{:else if "name" in part}<mark class="rounded-sm bg-primary-subtle text-link">
            {part.name}
          </mark>{:else}<span bind:this={anchor}></span>{/if}{/each}{"\u200b"}
    </div>
    <!-- The copy behind draws the text; only the caret, the selection and the placeholder show here. -->
    <textarea
      bind:this={field}
      rows={1}
      {value}
      {disabled}
      aria-autocomplete="list"
      aria-haspopup="listbox"
      aria-controls={open ? `${id}-list` : undefined}
      aria-activedescendant={open && option.active >= 0 ? `${id}-${options[option.active].id}` : undefined}
      oninput={(event) => {
        change(event.currentTarget.value);
        look(event.currentTarget.value, event.currentTarget.selectionStart);
      }}
      onselect={(event) => {
        const { selectionStart, selectionEnd } = event.currentTarget;
        if (at && selectionStart === selectionEnd) look(event.currentTarget.value, selectionEnd);
      }}
      onkeydown={(event) => {
        onKeyDownProp?.(event);
        if (event.defaultPrevented || !open) return;
        if (event.key === "Tab") {
          event.preventDefault();
          pick(option.active);
        } else if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          at = null;
        } else option.onKeyDown(event);
      }}
      onblur={(event) => {
        onblur?.(event);
        at = null;
      }}
      class={cn(
        TEXT,
        "h-full resize-none overflow-hidden bg-transparent text-transparent caret-fg outline-none placeholder:text-fg-subtle",
      )}
      {...rest}></textarea>
  </div>
  <PopoverPrimitive.Portal>
    <!-- The @ it hangs on is gone when it closes, so it leaves at once. -->
    <PopoverPrimitive.Content
      customAnchor={anchor}
      trapFocus={false}
      aria-label={l.people}
      align="start"
      side="bottom"
      sideOffset={6}
      collisionPadding={16}
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      onInteractOutside={(event) => event.preventDefault()}
      onmousedown={(event) => event.preventDefault()}
      class={cn(floatingPanel, "w-60 rounded-md data-[state=closed]:animate-none")}
    >
      <ul bind:this={list} id={`${id}-list`} role="listbox" aria-label={l.people} class="max-h-60 overflow-y-auto overscroll-contain p-1">
        {#each options as person, i (person.id)}
          <PersonOption
            id={`${id}-${person.id}`}
            {person}
            selected={false}
            active={i === option.active}
            onclick={() => pick(i)}
            onPointerMove={() => i !== option.active && option.setActive(i)}
          />
        {/each}
      </ul>
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
