<script lang="ts">
  import { cn } from "@/lib/cn";
  import { useCalm, useInView } from "../effect-utils";
  import type { TextRevealProps } from "./text-reveal";

  /** Text that shows up word by word. Screen readers get the whole text at once. */
  let { as: Tag = "p", by = "view", stagger = 50, target, text: words, class: className, style, ...rest }: TextRevealProps = $props();

  let ref = $state<HTMLElement | null>(null);
  const calm = useCalm();
  const seen = useInView(() => ref);
  const all = $derived(words.split(/\s+/).filter(Boolean));
  $effect(() => {
    const element = ref;
    if (by !== "scroll" || !element) return;
    if (calm.current) {
      element.style.setProperty("--reveal", "1");
      return;
    }
    const area = target;
    if (area === null) return;
    const from: HTMLElement | Window = area ?? window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect();
        const top = area?.getBoundingClientRect().top ?? 0;
        const height = area?.clientHeight ?? window.innerHeight;
        // From the moment the text is a little way in, until its end stands above the middle.
        const start = top + height * 0.85;
        const way = height * 0.4 + box.height;
        element.style.setProperty("--reveal", String(Math.max(0, Math.min(1, (start - box.top) / way))));
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  });
</script>

<!-- Without JavaScript the text is simply there. -->
<svelte:element
  this={Tag}
  bind:this={ref}
  data-slot="text-reveal"
  data-shown={seen.current || undefined}
  class={cn("text-fg", className)}
  style:--reveal={1}
  {style}
  {...rest}
>
  <span class="sr-only">{words}</span>
  <span aria-hidden="true">
    {#each all as word, i}
      <span>
        {#if i > 0}
          {" "}
        {/if}{#if by === "scroll"}
          <span style:opacity={`calc(0.6 + 0.4 * clamp(0, var(--reveal) * ${all.length} - ${i}, 1))`}>{word}</span>
        {:else}
          <span class="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
            <span
              class={cn(
                "inline-block transition-[translate] duration-(--duration-spring-gentle) ease-out [@media(scripting:none)]:translate-y-0 [@media(scripting:none)]:opacity-100",
                seen.current ? "translate-y-0" : "translate-y-full opacity-0",
              )}
              style:transition-delay={`${i * stagger}ms`}
            >
              {word}
            </span>
          </span>
        {/if}
      </span>
    {/each}
  </span>
</svelte:element>
