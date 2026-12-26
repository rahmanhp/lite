<script lang="ts">
  import { SmileyStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { EmojiPicker } from "@/components/ui/emoji-picker";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
  import { inputsDemo as c } from "@/content/inputs-demo";

  /** A button that opens the picker, and the emoji that were picked. */

  let open = $state(false);
  let picked = $state.raw<string[]>([]);
</script>

<div class="flex flex-col items-center gap-3">
  <p aria-live="polite" class="flex h-8 items-center gap-1 text-h4">
    {#if picked.length === 0}
      <span class="text-small font-regular text-fg-muted">{c.emoji.empty}</span>
    {:else}
      {#each picked as emoji, i (`${emoji}${i}`)}
        <span class="animate-spring-in">{emoji}</span>
      {/each}
    {/if}
  </p>
  <Popover bind:open>
    <PopoverTrigger>
      {#snippet child({ props })}
        <Button {...props} variant="secondary">
          <SmileyStrokeIcon aria-hidden="true" />
          {c.emoji.add}
        </Button>
      {/snippet}
    </PopoverTrigger>
    <PopoverContent aria-label={c.emoji.label} align="center" collisionPadding={16} class="w-auto p-0">
      <EmojiPicker
        onSelect={(emoji) => {
          picked = [...picked, emoji].slice(-6);
          open = false;
        }}
      />
    </PopoverContent>
  </Popover>
</div>
