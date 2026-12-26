<script lang="ts">
  import { HomeStrokeIcon } from "@liteds/icons-svelte";
  import { Dock, DockItem } from "@/components/ui/dock";
</script>

<Dock aria-label="Apps" class="fixed bottom-4 left-1/2 -translate-x-1/2">
  <DockItem label="Home" active>
    {#snippet child({ props })}
      <a {...props} href="/">
        <HomeStrokeIcon aria-hidden="true" />
      </a>
    {/snippet}
  </DockItem>
</Dock>
