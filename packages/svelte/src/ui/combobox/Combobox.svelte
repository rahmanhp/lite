<script lang="ts">
  import { CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { CommandEmpty, CommandItem, CommandList } from "../command";
  import { CommandState, defaultFilter } from "../command/command.svelte";
  import CommandSearch from "../command/CommandSearch.svelte";
  import { menuPanel } from "../overlay-styles";
  import type { ComboboxOption, ComboboxProps } from "./combobox";

  /**
   * Figma `Web / Combobox`: a 36px search field that filters a Material/Overlay list as you type (Closed, Open,
   * No results). The chosen option shows a check; picking one fills the field with its label.
   */
  let {
    options,
    defaultValue = "",
    value = $bindable(defaultValue),
    onValueChange,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    placeholder,
    emptyText,
    disabled,
    class: className,
  }: ComboboxProps = $props();

  const selected = $derived(options.find((option) => option.value === value));
  let open = $state(false);
  let field = $state<HTMLDivElement | null>(null);
  const id = $props.id();
  const command: CommandState = new CommandState(id, {
    filter: () => defaultFilter,
    // Opening the list again shows every option, not only the chosen one.
    shouldFilter: () => !selected || command.query !== selected.label,
  });
  command.query = untrack(() => selected?.label ?? "");

  const choose = (option: ComboboxOption) => {
    value = option.value;
    onValueChange?.(option.value);
    command.query = option.label;
    open = false;
  };
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div data-slot="combobox" class={cn("w-full", className)} onkeydown={(event) => open && command.onKeyDown(event)}>
  <PopoverPrimitive.Root bind:open>
    <div
      bind:this={field}
      class={cn(
        "flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link",
        disabled && "pointer-events-none bg-muted",
      )}
    >
      <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <CommandSearch
        expanded={open}
        aria-label={ariaLabelledby ? undefined : ariaLabel}
        aria-labelledby={ariaLabelledby}
        {placeholder}
        {disabled}
        class="h-full w-full min-w-0 bg-transparent text-small text-fg outline-none placeholder:text-fg-subtle disabled:text-fg-subtle"
        onValueChange={() => (open = true)}
        onfocus={() => (open = true)}
        onkeydown={(event) => {
          if (event.key === "Escape") open = false;
        }}
      />
    </div>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        customAnchor={field}
        sideOffset={4}
        align="start"
        role="presentation"
        trapFocus={false}
        class={cn(menuPanel, "w-(--bits-popover-anchor-width) min-w-0")}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (field?.contains(event.target as Node | null)) event.preventDefault();
        }}
        onFocusOutside={(event) => {
          if (field?.contains(event.target as Node | null)) event.preventDefault();
        }}
      >
        <CommandList label={ariaLabel} class="max-h-60 p-0">
          <CommandEmpty class="px-2 py-6">{emptyText}</CommandEmpty>
          {#each options as option (option.value)}
            <CommandItem value={option.label} class="justify-between" onSelect={() => choose(option)}>
              {option.label}
              {#if option.value === value}
                <CheckStrokeIcon aria-hidden="true" class="text-fg!" />
              {/if}
            </CommandItem>
          {/each}
        </CommandList>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>
</div>
