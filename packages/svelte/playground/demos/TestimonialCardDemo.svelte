<script lang="ts">
  import { person } from "./live-effects";
  import { TestimonialCard } from "@/components/ui/testimonial-card";
  import { effectsDemo as c } from "@/content/effects-demo";

  let { large = false }: { large?: boolean } = $props();

  const [first, second, third] = c.quotes;
</script>

{#if large}
  <TestimonialCard size="lg" name={first.name} role={first.role} avatar={[person, first]}>
    {first.text}
  </TestimonialCard>
{:else}
  <div class="grid w-full max-w-160 gap-4 sm:grid-cols-2">
    {#each [second, third] as quote (quote.name)}
      <TestimonialCard name={quote.name} role={quote.role} avatar={[person, quote]} rating={quote.rating}>
        {quote.text}
      </TestimonialCard>
    {/each}
  </div>
{/if}
