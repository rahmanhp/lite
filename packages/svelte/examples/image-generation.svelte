<script lang="ts">
  import { ImageGeneration } from "@/components/ui/image-generation";
</script>

<ImageGeneration
  prompt="Quiet hills at dawn"
  images={[
    { id: "1", status: "creating", progress: 45, src: rough, alt: "Hills at dawn" },
    { id: "2", status: "waiting", alt: "Hills at noon" },
  ]}
  value={chosen}
  onValueChange={(next) => (chosen = next)}
  onRetry={retry}
/>
