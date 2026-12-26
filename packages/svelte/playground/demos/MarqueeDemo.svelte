<script lang="ts">
  import { person } from "./live-effects";
  import {
    FolderStrokeIcon,
    LightningStrokeIcon,
    ShoppingBagStrokeIcon,
    SparkleStrokeIcon,
    SunStrokeIcon,
    SwatchesStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Marquee } from "@/components/ui/marquee";
  import { TestimonialCard } from "@/components/ui/testimonial-card";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { kind = "logos" }: { kind?: "logos" | "quotes" | "vertical" } = $props();
</script>

{#snippet cards(list: readonly (typeof c.quotes)[number][], vertical: boolean = false)}
  {#each list as quote (quote.name)}
    <TestimonialCard name={quote.name} role={quote.role} avatar={[person, quote]} class={vertical ? "w-full" : "w-72 shrink-0"}>
      {quote.text}
    </TestimonialCard>
  {/each}
{/snippet}

{#if kind === "logos"}
  {@const icons = [SwatchesStrokeIcon, SunStrokeIcon, LightningStrokeIcon, FolderStrokeIcon, SparkleStrokeIcon, ShoppingBagStrokeIcon]}
  <Marquee role="group" aria-label={c.marquee.label} gap="3rem" duration={30} class="py-4">
    {#each c.marquee.companies as name, i (name)}
      {@const Icon = icons[i]}
      <span class="flex shrink-0 items-center gap-2 text-h5 whitespace-nowrap text-fg-muted">
        <Icon aria-hidden="true" class="size-6" />
        {name}
      </span>
    {/each}
  </Marquee>
{:else}
  {#if kind === "vertical"}
    <div role="group" aria-label={c.marquee.quotesLabel} class="grid h-100 w-full max-w-160 grid-rows-1 gap-4 sm:grid-cols-2">
      <Marquee vertical duration={24}>
        {@render cards(c.quotes, true)}
      </Marquee>
      <Marquee vertical reverse duration={28} class="max-sm:hidden">
        {@render cards([...c.quotes].reverse(), true)}
      </Marquee>
    </div>
  {:else}
    <Marquee role="group" aria-label={c.marquee.quotesLabel} duration={50}>
      {@render cards(c.quotes)}
    </Marquee>
  {/if}
{/if}
