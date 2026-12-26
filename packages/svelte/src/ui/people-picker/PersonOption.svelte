<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuItem } from "../overlay-styles";
  import type { PickablePerson } from "./people-picker";
  import PersonAvatar from "./PersonAvatar.svelte";

  /** One person in a list of options: avatar, name and detail. Shared by People Picker and Mention Input. */
  let {
    ref = $bindable(null),
    person,
    selected,
    active,
    ...rest
  }: WithRef<
    { person: PickablePerson; selected: boolean; active: boolean; id: string; onclick: () => void; onPointerMove: () => void },
    "li"
  > = $props();
</script>

<li
  bind:this={ref}
  role="option"
  aria-selected={selected}
  data-highlighted={active ? "" : undefined}
  class={cn(menuItem, "h-auto min-h-10 py-1")}
  {...rest}
>
  <PersonAvatar {person} /><span class="flex min-w-0 flex-1 flex-col">
    <span class="truncate">{person.name}</span>
    {#if person.detail}
      <span class="truncate text-caption text-fg-muted">{person.detail}</span>
    {/if}
  </span>{#if selected}
    <CheckStrokeIcon aria-hidden="true" class="text-fg!" />
  {/if}
</li>
