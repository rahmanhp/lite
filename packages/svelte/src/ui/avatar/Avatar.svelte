<script lang="ts">
  import { Avatar as AvatarPrimitive } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { type AvatarProps, avatarVariants } from "./avatar";

  let { class: className, size, children, ...rest }: AvatarProps = $props();
</script>

<AvatarPrimitive.Root data-slot="avatar" class={cn(avatarVariants({ size }), className)} {...rest}>
  {#snippet child({ props })}
    <!-- A span, so an avatar can sit in a line of text. -->
    <span {...props}>{@render children?.()}</span>
  {/snippet}
</AvatarPrimitive.Root>
