<script lang="ts">
  import { AlertDialog as AlertDialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonVariants } from "../button";

  /** The confirming button: Primary, or Danger with `tone="destructive"`. */
  let {
    ref = $bindable(null),
    class: className,
    tone = "default",
    ...rest
  }: WithRef<
    AlertDialogPrimitive.ActionProps & {
      tone?: "default" | "destructive";
    }
  > = $props();
</script>

<AlertDialogPrimitive.Action
  bind:ref
  class={cn(
    buttonVariants({
      variant: tone === "destructive" ? "danger" : "primary",
      size: "sm",
    }),
    className,
  )}
  {...rest}
/>
