<script lang="ts">
  import { Carousel } from "@/components/ui/carousel";
</script>

<Carousel aria-label="Photos of the room" items={photos} perView={3}>
  {#snippet children(photo)}
    <img {...photo} />
  {/snippet}
</Carousel>
