<script lang="ts">
  import type { ChildSnippet } from "@/lib/node";
  import { useField } from "./field";

  /**
   * Gives the control (Input, Textarea, a Select trigger…) the field's id, state and description:
   * `{#snippet child({ props })}<Input {...props} />{/snippet}`.
   */
  let { child, ...rest }: { child: ChildSnippet; [prop: string]: unknown } = $props();

  const fieldOf = useField();
  const attrs = $derived.by((): Record<string, unknown> => {
    const { id, messageId, invalid, disabled } = fieldOf();
    return { id, "aria-describedby": messageId, ...(invalid && { "aria-invalid": true }), ...(disabled && { disabled }), ...rest };
  });
</script>

{@render child({ props: attrs })}
