<script lang="ts">
  import Place from "./Place.svelte";
  import { Carousel } from "@/components/ui/carousel";
  import { dataDemo as c } from "@/content/data-demo";

  let { quotes = false }: { quotes?: boolean } = $props();
</script>

{#if quotes}
  <Carousel aria-label={c.carousel.quotes} class="max-w-120 text-left" items={c.carousel.said}>
    {#snippet children(quote)}
      <figure class="flex h-full flex-col gap-3 rounded-lg border border-line bg-bg p-6">
        <blockquote class="text-body-lg text-fg">{quote.text}</blockquote>
        <figcaption class="text-small text-fg-muted">{quote.name}</figcaption>
      </figure>
    {/snippet}
  </Carousel>
{:else}
  <Carousel aria-label={c.carousel.label} perView={3} class="text-left" items={c.carousel.places}>
    {#snippet children(place, i)}
      <div class="overflow-hidden rounded-lg border border-line bg-bg">
        <Place index={i} />
        <div class="flex flex-col gap-0.5 p-3">
          <p class="text-small font-semibold text-fg">{place.name}</p>
          <p class="text-caption text-fg-muted">{place.detail}</p>
          <p class="pt-1 text-small text-fg">{place.price}</p>
        </div>
      </div>
    {/snippet}
  </Carousel>
{/if}
