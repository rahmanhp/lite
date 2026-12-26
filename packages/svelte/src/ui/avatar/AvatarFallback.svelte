<script lang="ts">
  import { Avatar as AvatarPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Initials, or an icon (`muted` background) while the image loads or when there is none. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<AvatarPrimitive.FallbackProps> = $props();
</script>

<AvatarPrimitive.Fallback
  bind:ref
  data-slot="avatar-fallback"
  class={cn("flex size-full items-center justify-center has-[svg]:bg-muted has-[svg]:text-fg-muted", className)}
  {...rest}
/>
