<script lang="ts">
  import { Avatar, AvatarFallback, AvatarImage } from "../avatar";
  import { initialsOf, type PickablePerson } from "./people-picker";

  /** A person's picture or initials next to their name. */
  let { person, class: className }: { person: PickablePerson; class?: string } = $props();
</script>

<Avatar size={24} aria-hidden="true" class={className}>
  {#if person.src}
    <AvatarImage src={person.src} alt="" />
  {/if}
  <AvatarFallback>
    {initialsOf(person.name)}
  </AvatarFallback>
</Avatar>
