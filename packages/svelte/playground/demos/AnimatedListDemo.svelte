<script lang="ts">
  import Again from "./Again.svelte";
  import Note from "./Note.svelte";
  import { CalendarStrokeIcon, ShieldCheckStrokeIcon, ShoppingBagStrokeIcon, StarStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { AnimatedList } from "@/components/ui/animated-list";
  import { effectsDemo as c } from "@/content/effects-demo";

  const icons = [ShoppingBagStrokeIcon, ShieldCheckStrokeIcon, StarStrokeIcon, CalendarStrokeIcon, UsersStrokeIcon];
</script>

<Again>
  <div class="h-92 w-full max-w-80 overflow-hidden">
    <AnimatedList aria-label={c.list.label} interval={900} items={[...c.list.items].reverse()} getKey={(item) => item.id}>
      {#snippet children({ title, text, time }, i)}
        {@const Icon = icons[4 - i]}
        <Note {title} {text} {time}>
          {#snippet icon()}
            <Icon />
          {/snippet}
        </Note>
      {/snippet}
    </AnimatedList>
  </div>
</Again>
