<script lang="ts">
  import { ImageCompare } from "@/components/ui/image-compare";
</script>

<ImageCompare>
  {#snippet before()}
    <img src="/old.jpg" alt="The kitchen with brown tiles" />
  {/snippet}
  {#snippet after()}
    <img src="/new.jpg" alt="The kitchen with white walls" />
  {/snippet}
</ImageCompare>
