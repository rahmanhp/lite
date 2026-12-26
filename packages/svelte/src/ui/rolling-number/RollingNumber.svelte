<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { DIGITS, type RollingNumberProps } from "./rolling-number";

  /**
   * A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. Its size and
   * color come from the text around it.
   */
  let {
    ref = $bindable(null),
    value,
    format,
    locale = "en-US",
    prefix = "",
    suffix = "",
    class: className,
    ...rest
  }: WithRef<RollingNumberProps, "span"> = $props();

  const text = $derived(`${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`);
  const chars = $derived(Array.from(text));
</script>

<span bind:this={ref} data-slot="rolling-number" class={cn("inline-flex tabular-nums", className)} {...rest}>
  <span class="sr-only">{text}</span>
  {#each chars as char, i (`${chars.length - i}-${char}`)}
    {@const place = chars.length - i}
    {@const digit = DIGITS.indexOf(char)}
    {#if digit < 0}
      <span aria-hidden="true" class="animate-fade-in whitespace-pre">{char}</span>
    {:else}
      <span aria-hidden="true" class="relative inline-block animate-fade-in overflow-hidden [overflow-clip-margin:0.1em]">
        <span class="invisible">{char}</span><span
          class="absolute inset-x-0 top-0 flex flex-col transition-transform duration-(--duration-slowest) ease-out"
          style:transform={`translateY(${digit * -10}%)`}
          style:transition-delay={`${Math.min(place, 6) * 20}ms`}
        >
          {#each DIGITS as d (d)}
            <span>{d}</span>
          {/each}
        </span>
      </span>
    {/if}
  {/each}
</span>
