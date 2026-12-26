<script lang="ts">
  import type { Snippet } from "svelte";

  /**
   * Working demos of the navigation, overlay and feedback components, for the docs pages and the component preview. They
   * keep their own state and change nothing outside their stage, except the theme toggle, which switches this site.
   */
  let { children }: { children?: Snippet } = $props();
</script>

<p role="status" class="text-center text-small text-fg-muted">{@render children?.()}</p>
