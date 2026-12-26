<script lang="ts">
  import { AlertDialog as AlertDialogPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonVariants } from "../button";

  let { ref = $bindable(null), class: className, ...rest }: WithRef<AlertDialogPrimitive.CancelProps> = $props();
</script>

<AlertDialogPrimitive.Cancel bind:ref class={cn(buttonVariants({ variant: "secondary", size: "sm" }), className)} {...rest} />
