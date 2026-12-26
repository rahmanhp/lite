<script lang="ts">
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { fieldBox, fieldText, fill, useActiveOption } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { TagChip, tagKeyDown } from "../tag-input";
  import { LABELS, type PeoplePickerProps, type PickablePerson } from "./people-picker";
  import PersonAvatar from "./PersonAvatar.svelte";
  import PersonOption from "./PersonOption.svelte";

  /** People to assign, invite or share with: type a name, choose from the list, and each one becomes a tag with a picture. */
  let {
    people,
    defaultValue = [],
    onValueChange,
    max = Infinity,
    onSearch,
    labels,
    class: className,
    disabled,
    placeholder,
    name,
    onkeydown: onKeyDownProp,
    value = $bindable(defaultValue),
    ...rest
  }: PeoplePickerProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setValue = (next: string[]) => {
    value = next;
    onValueChange?.(next);
  };
  let open = $state(false);
  let query = $state("");
  let said = $state("");
  let box = $state<HTMLDivElement | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  let list = $state<HTMLUListElement | null>(null);
  // People who were chosen stay known after a search returns others.
  let known = $state.raw<Record<string, PickablePerson>>({});
  const find = (personId: string) => people.find((person) => person.id === personId) ?? known[personId];
  const chosen = $derived(value.flatMap((personId) => find(personId) ?? []));
  const words = $derived(query.trim().toLowerCase());
  const rows = $derived(people.filter((person) => `${person.name} ${person.detail ?? ""}`.toLowerCase().includes(words)));
  const search = (text: string) => {
    query = text;
    onSearch?.(text);
  };
  const remove = (person: PickablePerson) => {
    setValue(value.filter((other) => other !== person.id));
    said = fill(l.removed, { name: person.name });
  };
  const toggle = (index: number) => {
    const person = rows[index];
    if (value.includes(person.id)) remove(person);
    else {
      if (max > 1 && value.length >= max) return;
      known = { ...known, [person.id]: person };
      setValue(max === 1 ? [person.id] : [...value, person.id]);
      said = fill(l.added, { name: person.name });
      if (value.length >= max) open = false;
    }
    search("");
    field?.focus();
  };
  const options = useActiveOption(
    () => rows.length,
    (index) => toggle(index),
    () => list,
  );
</script>

<PopoverPrimitive.Root bind:open>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={box}
    data-slot="people-picker"
    onmousedown={(event) => {
      if (disabled || (event.target as Element).closest("button")) return;
      if (!(event.target as Element).closest("input")) event.preventDefault();
      field?.focus();
      open = true;
    }}
    class={cn(fieldBox, "min-h-9 cursor-text flex-wrap gap-1.5 px-1.5 py-1.25 text-small", className)}
  >
    <ul role="list" aria-label={l.people} class="contents">
      {#each chosen as person (person.id)}
        <TagChip
          disabled={disabled ?? undefined}
          onRemove={() => {
            remove(person);
            field?.focus();
          }}
          removeLabel={fill(l.remove, { name: person.name })}
          onKeyDown={(event) => tagKeyDown(event, field, () => remove(person))}
        >
          {#snippet leading()}
            <PersonAvatar {person} class="size-5" />
          {/snippet}
          {person.name}
        </TagChip>
      {/each}
    </ul>
    <input
      bind:this={field}
      role="combobox"
      aria-expanded={open}
      aria-autocomplete="list"
      aria-controls={open ? `${id}-list` : undefined}
      aria-activedescendant={open && options.active >= 0 ? `${id}-${rows[options.active].id}` : undefined}
      autocomplete="off"
      value={query}
      {disabled}
      placeholder={chosen.length === 0 ? placeholder : undefined}
      oninput={(event) => {
        search(event.currentTarget.value);
        options.setActive(0);
        open = true;
      }}
      onkeydown={(event) => {
        onKeyDownProp?.(event);
        if (event.defaultPrevented) return;
        if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
          event.preventDefault();
          open = true;
        } else if (open && options.onKeyDown(event)) return;
        else if ((event.key === "Backspace" || event.key === "ArrowLeft") && query === "" && chosen.length > 0) {
          event.preventDefault();
          const buttons = box?.querySelectorAll<HTMLElement>("[data-slot=tag-chip-remove]");
          buttons?.[buttons.length - 1]?.focus();
        } else if (event.key === "Tab") open = false;
      }}
      class={cn(fieldText, "h-6 w-auto min-w-20 flex-1 px-1.5")}
      {...rest}
    />
    {#if name}
      {#each value as personId (personId)}
        <input type="hidden" {name} value={personId} />
      {/each}
    {/if}
    <span role="status" class="sr-only">{said}</span>
  </div>
  <PopoverPrimitive.Portal>
    <!-- A press on an option keeps the focus in the field. -->
    <PopoverPrimitive.Content
      customAnchor={box}
      aria-label={l.people}
      align="start"
      sideOffset={4}
      collisionPadding={16}
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      onInteractOutside={(event) => {
        if (box?.contains(event.target as Node)) event.preventDefault();
      }}
      onmousedown={(event) => event.preventDefault()}
      class={cn(floatingPanel, "w-(--bits-popover-anchor-width) min-w-56 rounded-md")}
    >
      <ul
        bind:this={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={l.people}
        aria-multiselectable={max > 1}
        class={cn("max-h-60 overflow-y-auto overscroll-contain p-1", rows.length === 0 && "hidden")}
      >
        {#each rows as person, i (person.id)}
          <PersonOption
            id={`${id}-${person.id}`}
            {person}
            selected={value.includes(person.id)}
            active={i === options.active}
            onclick={() => toggle(i)}
            onPointerMove={() => i !== options.active && options.setActive(i)}
          />
        {/each}
      </ul>
      <p role="status" class="px-3 py-6 text-center text-small text-fg-muted empty:hidden">{rows.length === 0 ? l.empty : ""}</p>
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
