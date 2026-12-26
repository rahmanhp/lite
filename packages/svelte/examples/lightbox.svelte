<script lang="ts">
  import { Lightbox } from "@/components/ui/lightbox";

  let open = $state<number | null>(null);
</script>

<button onclick={() => (open = 0)}>…</button>
<Lightbox bind:index={open} images={[{ src, alt: "Hills at dawn" }]} />
