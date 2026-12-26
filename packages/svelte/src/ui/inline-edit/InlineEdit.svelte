<script lang="ts">
  import { PencilStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { takeFocus } from "@/lib/focus";
  import type { WithRef } from "@/lib/node";
  import { Spinner } from "../spinner";
  import { type InlineEditProps, LABELS } from "./inline-edit";

  /**
   * Text that turns into a field when people press it. Enter or a click elsewhere saves, Escape brings the old text
   * back. It takes the type style around it, so a heading stays a heading while it is edited.
   */
  let {
    ref = $bindable(null),
    label,
    defaultValue = "",
    onSave,
    placeholder,
    required = false,
    disabled = false,
    labels,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<InlineEditProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setValue = (next: string) => {
    value = next;
  };
  let draft = $state<string | null>(null);
  let status = $state<"idle" | "saving" | "error">("idle");
  let button = $state<HTMLButtonElement | null>(null);
  const editing = $derived(draft !== null);
  const close = (refocus: boolean) => {
    draft = null;
    status = "idle";
    // The button comes back in the next frame.
    if (refocus) requestAnimationFrame(() => button?.focus());
  };
  const save = async (refocus: boolean) => {
    if (draft === null || status === "saving") return;
    const next = draft.trim();
    if (next === value || (required && next === "")) return close(refocus);
    try {
      const result = onSave?.(next);
      if (result instanceof Promise) {
        status = "saving";
        await result;
      }
      setValue(next);
      close(refocus);
    } catch {
      status = "error";
    }
  };
  const box = "-mx-2 rounded-md border px-2 py-1";
</script>

<div bind:this={ref} data-slot="inline-edit" class={cn("flex min-w-0 flex-col gap-1", className)} {...rest}>
  {#if editing}
    <span class="relative flex">
      <input
        bind:value={draft}
        {@attach takeFocus}
        aria-label={label}
        aria-invalid={status === "error" || undefined}
        aria-describedby={status === "error" ? `${id}-error` : undefined}
        readonly={status === "saving"}
        {placeholder}
        onfocus={(event) => event.currentTarget.select()}
        onblur={() => save(false)}
        onkeydown={(event) => {
          if (event.isComposing) return;
          if (event.key === "Enter") {
            event.preventDefault();
            save(true);
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close(true);
          }
        }}
        class={cn(
          box,
          "w-[calc(100%+1rem)] min-w-0 border-link bg-bg ring-1 ring-link outline-none placeholder:text-fg-subtle aria-invalid:border-danger aria-invalid:ring-danger",
          status === "saving" && "pr-9 text-fg-muted",
        )}
      />
      {#if status === "saving"}
        <Spinner size={16} label={l.saving} class="absolute top-1/2 right-1 -mt-2" />
      {/if}
    </span>
  {:else}
    <button
      bind:this={button}
      type="button"
      {disabled}
      onclick={() => (draft = value)}
      class={cn(
        box,
        "group/edit flex max-w-[calc(100%+1rem)] min-w-0 cursor-text items-center gap-2 self-start border-transparent text-left transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent",
      )}
    >
      <span class="sr-only">{l.edit.replace("{name}", label)},{" "}</span>
      <span class={cn("truncate", !value && "text-fg-muted")}>{value || placeholder}</span>
      {#if !disabled}
        <PencilStrokeIcon
          aria-hidden="true"
          class="size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100"
        />
      {/if}
    </button>
  {/if}
  <p id={`${id}-error`} role="status" class="text-caption font-regular text-danger empty:hidden">{status === "error" ? l.error : ""}</p>
</div>
