<script lang="ts">
  import Knot from "./Knot.svelte";
  import { CalendarStrokeIcon, ChatCircleStrokeIcon, FolderStrokeIcon, PersonStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-svelte";
  import { AnimatedBeam } from "@/components/ui/animated-beam";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { simple = false }: { simple?: boolean } = $props();

  let box = $state<HTMLDivElement | null>(null);
  let a = $state<HTMLDivElement | null>(null);
  let b = $state<HTMLDivElement | null>(null);
  let d = $state<HTMLDivElement | null>(null);
  let hub = $state<HTMLDivElement | null>(null);
  let you = $state<HTMLDivElement | null>(null);
  const { sources, hub: name, target } = c.beam;
</script>

{#snippet middle()}
  <Knot bind:ref={hub} label={name} large>
    <SparkleStrokeIcon class="text-link" />
  </Knot>
{/snippet}

{#snippet end()}
  <Knot bind:ref={you} label={target}>
    <PersonStrokeIcon />
  </Knot>
{/snippet}

{#if simple}
  <div bind:this={box} class="relative flex w-full max-w-80 items-center justify-between py-6">
    {@render middle()}
    {@render end()}
    <AnimatedBeam container={box} from={hub} to={you} curve={28} />
    <AnimatedBeam container={box} from={hub} to={you} curve={-28} reverse delay={1} class="text-success" />
  </div>
{:else}
  <div bind:this={box} class="relative flex w-full max-w-120 items-center justify-between">
    <div class="flex flex-col gap-8">
      <Knot bind:ref={a} label={sources[0]}>
        <FolderStrokeIcon />
      </Knot>
      <Knot bind:ref={b} label={sources[1]}>
        <ChatCircleStrokeIcon />
      </Knot>
      <Knot bind:ref={d} label={sources[2]}>
        <CalendarStrokeIcon />
      </Knot>
    </div>
    {@render middle()}
    {@render end()}
    <AnimatedBeam container={box} from={a} to={hub} curve={40} />
    <AnimatedBeam container={box} from={b} to={hub} delay={0.6} />
    <AnimatedBeam container={box} from={d} to={hub} curve={-40} delay={1.2} />
    <AnimatedBeam container={box} from={hub} to={you} delay={0.9} />
  </div>
{/if}
