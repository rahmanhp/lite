<script lang="ts">
  import type { CoachmarkProps } from "./coachmark";
  import Tour from "./Tour.svelte";

  /**
   * A short tour of a page: the page goes dark, one element stays lit, and a card next to it says what it is for. The page
   * scrolls to each element by itself.
   */
  let { steps, open = $bindable(), onOpenChange, step = $bindable(), ...rest }: CoachmarkProps = $props();
</script>

<!-- A closed tour is not on the page at all, so each start begins at the first step. -->
{#if open && steps.length > 0}
  <Tour
    {steps}
    bind:step
    onClose={() => {
      open = false;
      onOpenChange?.(false);
    }}
    {...rest}
  />
{/if}
