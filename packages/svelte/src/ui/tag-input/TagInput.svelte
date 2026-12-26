<script lang="ts">
  import { cn } from "@/lib/cn";
  import { fieldBox, fieldText, fill } from "../input-utils";
  import { LABELS, type TagInputProps, tagKeyDown } from "./tag-input";
  import TagChip from "./TagChip.svelte";

  /**
   * Several short values in one field. Enter or a comma adds what was typed, a pasted list becomes many tags, and
   * Backspace in the empty field goes back to the last tag.
   */
  let {
    defaultValue = [],
    onValueChange,
    max = Infinity,
    pattern,
    labels,
    class: className,
    disabled,
    placeholder,
    name,
    onblur,
    onkeydown,
    onpaste,
    value: tags = $bindable(defaultValue),
    ...rest
  }: TagInputProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setTags = (next: string[]) => {
    tags = next;
    onValueChange?.(next);
  };
  let text = $state("");
  let repeat = $state.raw<{ tag: string; count: number } | null>(null);
  let said = $state("");
  let field = $state<HTMLInputElement | null>(null);
  const valid = (tag: string) => !pattern || new RegExp(pattern, "u").test(tag);
  const add = (raw: string) => {
    const next = [...tags];
    let twice = "";
    for (const part of raw.split(/[,;\n\t]/)) {
      const tag = part.trim();
      if (!tag || next.length >= max) continue;
      const same = next.find((other) => other.toLowerCase() === tag.toLowerCase());
      if (same) twice = same;
      else next.push(tag);
    }
    if (next.length > tags.length) {
      said = fill(l.added, { tag: next.slice(tags.length).join(", ") });
      setTags(next);
    } else if (twice) {
      repeat = { tag: twice, count: (repeat?.count ?? 0) + 1 };
      said = fill(l.exists, { tag: twice });
    }
    text = "";
  };
  const remove = (tag: string) => {
    setTags(tags.filter((other) => other !== tag));
    said = fill(l.removed, { tag });
  };
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  data-slot="tag-input"
  onmousedown={(event) => {
    if ((event.target as Element).closest("button, input")) return;
    event.preventDefault();
    field?.focus();
  }}
  class={cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", className)}
>
  <ul role="list" aria-label={l.tags} class="contents">
    {#each tags as tag (repeat?.tag === tag ? `${tag}-${repeat.count}` : tag)}
      <!-- A tag that is typed twice shakes: a new key starts the animation again. -->
      <TagChip
        invalid={!valid(tag)}
        disabled={disabled ?? undefined}
        onRemove={() => {
          remove(tag);
          field?.focus();
        }}
        removeLabel={fill(l.remove, { tag })}
        onKeyDown={(event) => tagKeyDown(event, field, () => remove(tag))}
        class={cn(repeat?.tag === tag && "animate-shake")}
      >
        {tag}
      </TagChip>
    {/each}
  </ul>
  <input
    bind:this={field}
    type="text"
    autocomplete="off"
    value={text}
    {disabled}
    readonly={tags.length >= max}
    placeholder={tags.length === 0 ? placeholder : undefined}
    oninput={(event) => {
      const field = event.currentTarget;
      const next = field.value;
      if (/[,;]$/.test(next)) {
        add(next);
        field.value = text;
      } else text = next;
    }}
    onpaste={(event) => {
      onpaste?.(event);
      const pasted = event.clipboardData?.getData("text") ?? "";
      if (event.defaultPrevented || !/[,;\n\t]/.test(pasted)) return;
      event.preventDefault();
      add(text + pasted);
    }}
    onkeydown={(event) => {
      onkeydown?.(event);
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === "Enter" && text.trim()) {
        event.preventDefault();
        add(text);
      } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && text === "" && tags.length > 0) {
        event.preventDefault();
        const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
        buttons?.[buttons.length - 1]?.focus();
      }
    }}
    onblur={(event) => {
      onblur?.(event);
      if (text.trim()) add(text);
    }}
    class={cn(fieldText, "h-6 w-auto min-w-20 flex-1 px-1.5")}
    {...rest}
  />
  {#if name}
    {#each tags as tag (tag)}
      <input type="hidden" {name} value={tag} />
    {/each}
  {/if}
  <span role="status" class="sr-only">{said}</span>
</div>
