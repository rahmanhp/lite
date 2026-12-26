<script lang="ts">
  import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { fieldAction, fieldBox, fieldSizes, fieldText } from "../input-utils";
  import { Kbd } from "../kbd";
  import { Spinner } from "../spinner";
  import { LABELS, type SearchInputProps } from "./search-input";

  /** A search field: Enter searches, Escape or the clear button empties it, and a key can bring people to it. */
  let {
    defaultValue = "",
    onValueChange,
    onSearch,
    size = "md",
    loading = false,
    shortcut,
    labels,
    class: className,
    onkeydown,
    value = $bindable(defaultValue),
    ...rest
  }: SearchInputProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  let field = $state<HTMLInputElement | null>(null);
  $effect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      // Someone who is typing somewhere else means the letter, not the shortcut.
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
      event.preventDefault();
      field?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
</script>

<div data-slot="search-input" class={cn(fieldBox, fieldSizes[size], "gap-2 pr-1.5 pl-3", className)}>
  <span class="flex shrink-0 text-fg-muted">
    {#if loading}
      <Spinner size={16} label={l.loading} />
    {:else}
      <MagnifyingStrokeIcon aria-hidden="true" class="size-4" />
    {/if}
  </span><input
    bind:value={() => value, setValue}
    bind:this={field}
    type="search"
    enterkeyhint="search"
    autocomplete="off"
    aria-keyshortcuts={shortcut}
    onkeydown={(event) => {
      onkeydown?.(event);
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === "Enter") onSearch?.(value);
      else if (event.key === "Escape" && value !== "") {
        // Keep a dialog around the field open: this Escape only empties the search.
        event.preventDefault();
        event.stopPropagation();
        setValue("");
      }
    }}
    class={cn(fieldText, "appearance-none [&::-webkit-search-cancel-button]:hidden")}
    {...rest}
  />{#if value !== ""}
    <button
      type="button"
      aria-label={l.clear}
      disabled={rest.disabled}
      onclick={() => {
        setValue("");
        field?.focus();
      }}
      class={cn(fieldAction, "animate-fade-in")}
    >
      <CancelStrokeIcon aria-hidden="true" />
    </button>
  {:else if shortcut}
    <Kbd aria-hidden="true" class="pointer-coarse:hidden">
      {shortcut}
    </Kbd>
  {/if}
</div>
