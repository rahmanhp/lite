<script lang="ts">
  import { AspectRatio as AspectRatioPrimitive } from "bits-ui";

  /** Figma `Web / Aspect Ratio`: keeps media at a ratio such as 16 / 9, 4 / 3 or 1. */
  let { ...rest }: AspectRatioPrimitive.RootProps = $props();
</script>

<AspectRatioPrimitive.Root data-slot="aspect-ratio" {...rest} />
