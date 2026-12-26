<script lang="ts">
  import { Avatar as AvatarPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Needs an `alt` (the person's name), or `alt=""` when the name is written next to it. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<AvatarPrimitive.ImageProps> = $props();
</script>

<AvatarPrimitive.Image bind:ref data-slot="avatar-image" class={cn("size-full object-cover", className)} {...rest} />
