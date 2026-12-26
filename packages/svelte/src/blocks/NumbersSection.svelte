<script lang="ts">
  import { onMount } from "svelte";
  import { RollingNumber } from "@/components/ui/rolling-number";

  /** Example content: replace it with your own. */
  const content = {
    title: "Small team, long list of friends",
    lead: "Counted on 1 December 2026.",
    numbers: [
      { value: 12400, label: "teams use it every week", suffix: "+" },
      { value: 38, label: "countries, from Jakarta to Oslo" },
      { value: 99.98, label: "of the time it just works", suffix: "%", format: { minimumFractionDigits: 2 } },
      { value: 4, label: "minutes until a person answers" },
    ] as { value: number; label: string; suffix?: string; format?: Intl.NumberFormatOptions }[],
  };

  /** Four numbers that say how you are doing. They count up once, when people reach them. */

  let area = $state<HTMLElement | null>(null);
  // Right from the start the page holds the real numbers. Only a section below the fold waits at zero.
  let counting = $state(false);
  onMount(() => {
    const section = area;
    if (!section || !("IntersectionObserver" in window)) return;
    let waits = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (waits) counting = false;
          observer.disconnect();
        } else if (!waits) {
          waits = true;
          counting = true;
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  });
</script>

<section bind:this={area} class="w-full rounded-xl bg-primary-subtle px-6 py-12 @container">
  <div class="mx-auto max-w-240">
    <h2 class="text-h3 font-semibold text-balance">{content.title}</h2>
    <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
    <dl class="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 @md:grid-cols-4">
      {#each content.numbers as number (number.label)}
        <div class="flex flex-col-reverse justify-end gap-1">
          <dt class="text-small text-fg-muted">{number.label}</dt>
          <dd class="text-h3 font-semibold text-link">
            <RollingNumber value={counting ? 0 : number.value} suffix={number.suffix} format={number.format} />
          </dd>
        </div>
      {/each}
    </dl>
  </div>
</section>
