<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { createAttachmentKey } from "svelte/attachments";
  import type { ChildSnippet } from "@/lib/node";
  import { AnchorContext } from "./popover";

  let { child, children, ...rest }: HTMLAttributes<HTMLDivElement> & { child?: ChildSnippet } = $props();

  const anchorOf = AnchorContext.get();
  const key = createAttachmentKey();
  const attach = (element: HTMLElement) => {
    anchorOf().element = element;
    return () => {
      anchorOf().element = null;
    };
  };
</script>

{#if child}
  {@render child({ props: { ...rest, [key]: attach } })}
{:else}
  <div {...rest} {@attach attach}>{@render children?.()}</div>
{/if}
