<script lang="ts">
  import { pictures } from "./live-navigation";
  import { fill } from "@/components/ui/input-utils";
  import { Lightbox } from "@/components/ui/lightbox";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let open = $state<number | null>(null);
</script>

<div class="grid w-full max-w-120 grid-cols-2 gap-3 sm:grid-cols-4">
  {#each pictures as picture, i (picture.alt)}
    <button
      type="button"
      aria-label={fill(c.lightbox.open, { alt: picture.alt })}
      onclick={() => (open = i)}
      class="aspect-square cursor-zoom-in overflow-hidden rounded-lg border border-line"
    >
      <!-- eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself --><img
        src={picture.src}
        alt=""
        class="size-full object-cover transition-transform duration-(--duration-slow) hover:scale-105"
      />
    </button>
  {/each}
</div>
<Lightbox bind:index={open} images={pictures} />
