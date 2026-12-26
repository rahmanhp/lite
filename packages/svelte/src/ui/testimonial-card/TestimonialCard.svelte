<script lang="ts">
  import { StarSolidIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { LABELS, type TestimonialCardProps } from "./testimonial-card";

  /** What somebody said about a product, with their name, picture and job. */
  let {
    ref = $bindable(null),
    name,
    role,
    avatar,
    logo,
    rating,
    size = "md",
    labels,
    class: className,
    children,
    ...rest
  }: WithRef<TestimonialCardProps, "figure"> = $props();

  const large = $derived(size === "lg");
</script>

<figure
  bind:this={ref}
  data-slot="testimonial-card"
  class={cn(
    "flex w-full flex-col text-fg",
    large ? "max-w-180 items-center gap-8 text-center" : "max-w-96 gap-5 rounded-lg border border-line bg-bg p-5 text-left",
    className,
  )}
  {...rest}
>
  <Render node={logo} />
  {#if rating}
    <div role="img" aria-label={(labels?.rating ?? LABELS.rating).replace("{count}", String(rating))} class="flex gap-0.5 text-warning">
      {#each [1, 2, 3, 4, 5] as star (star)}
        <StarSolidIcon aria-hidden="true" class={cn("size-4", star > rating && "text-line-strong")} />
      {/each}
    </div>
  {/if}
  <blockquote class={cn("text-pretty", large ? "text-h3" : "text-body")}>{@render children?.()}</blockquote>
  <figcaption class={cn("flex items-center gap-3 text-left", !large && "mt-auto")}>
    <Render node={avatar} />
    <span class="flex min-w-0 flex-col">
      <span class="text-small font-medium">{name}</span>
      {#if role}
        <span class="text-caption text-fg-muted"><Render node={role} /></span>
      {/if}
    </span>
  </figcaption>
</figure>
