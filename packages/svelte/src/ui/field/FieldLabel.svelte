<script lang="ts">
  import type { WithRef } from "@/lib/node";
  import { Label, type LabelProps } from "../label";
  import { useField } from "./field";

  let { ref = $bindable(null), ...rest }: WithRef<LabelProps> = $props();

  const fieldOf = useField();
</script>

<Label bind:ref for={fieldOf().id} {...rest} />
