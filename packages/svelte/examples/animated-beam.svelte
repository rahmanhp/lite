<script lang="ts">
  import { AnimatedBeam } from "@/components/ui/animated-beam";

  let box = $state<HTMLDivElement | null>(null);
  let files = $state<HTMLDivElement | null>(null);
  let app = $state<HTMLDivElement | null>(null);
</script>

<div bind:this={box} class="relative flex justify-between">
  <div bind:this={files} class="relative z-10 …">…</div>
  <div bind:this={app} class="relative z-10 …">…</div>
  <AnimatedBeam container={box} from={files} to={app} curve={40} />
</div>
