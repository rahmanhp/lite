<script lang="ts">
  import Stage from "./Stage.svelte";
  import { Particles } from "@/components/ui/particles";
</script>

<Stage>
  {#snippet background()}
    <Particles />
  {/snippet}
</Stage>
