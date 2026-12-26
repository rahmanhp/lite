<script lang="ts">
  import { Globe } from "@/components/ui/globe";
  import { effectsDemo as c } from "@/content/effects-demo";
  import { ARCS, MARKERS } from "./heavy";

  let { still = false }: { still?: boolean } = $props();
</script>

<Globe
  aria-label={c.globe}
  markers={MARKERS}
  arcs={still ? undefined : ARCS}
  speed={still ? 0 : 1}
  class={still ? "max-w-60" : "max-w-100"}
/>
