<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fill } from "../input-utils";
  import { ICONS, LABELS, type RatingProps, SIZES } from "./rating";

  /** A score from 1 to 5. To give one it is a group of radio buttons; `readOnly` shows an average as a picture. */
  let {
    ref = $bindable(null),
    defaultValue = 0,
    onValueChange,
    max = 5,
    size = "md",
    icon = "star",
    readOnly = false,
    disabled = false,
    name,
    labels,
    class: className,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<RatingProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setValue = (next: number) => {
    value = next;
    onValueChange?.(next);
  };
  let hover = $state(0);
  const Icon = $derived(ICONS[icon]);
  const tone = $derived(icon === "star" ? "text-(--liteds-amber-400)" : "text-danger");
  const items = $derived(Array.from({ length: max }, (_, i) => i + 1));
  const shown = $derived(hover || value);
</script>

{#if readOnly}
  {@const text = fill(l.value, { value, max })}
  <div
    bind:this={ref}
    role="img"
    data-slot="rating"
    aria-label={ariaLabel ? `${ariaLabel}, ${text}` : text}
    class={cn("inline-flex gap-0.5", className)}
    {...rest}
  >
    {#each items as n (n)}
      <span class={cn("relative block", SIZES[size])}>
        <Icon class="size-full text-line-strong" /><span
          class="absolute inset-y-0 left-0 overflow-hidden"
          style:width={`${Math.min(1, Math.max(0, value - n + 1)) * 100}%`}
        >
          <Icon class={cn(SIZES[size], "max-w-none", tone)} />
        </span>
      </span>
    {/each}
  </div>
{:else}
  <div
    bind:this={ref}
    role="radiogroup"
    data-slot="rating"
    aria-label={labelledBy ? undefined : (ariaLabel ?? l.rating)}
    aria-labelledby={labelledBy}
    aria-disabled={disabled || undefined}
    onpointerleave={() => (hover = 0)}
    class={cn("inline-flex", disabled && "opacity-50", className)}
    {...rest}
  >
    {#each items as n (n)}
      <label
        onpointerenter={(event) => {
          if (event.pointerType === "mouse" && !disabled) hover = n;
        }}
        class={cn(
          "flex rounded-sm p-0.5 transition-transform active:scale-90 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
          size === "sm" && "p-1",
        )}
      >
        <!-- A press on the rating that is already given takes it back. -->
        <input
          type="radio"
          name={name ?? `${id}-rating`}
          value={n}
          checked={value === n}
          {disabled}
          aria-label={fill(l.item, { value: n, max })}
          onchange={() => setValue(n)}
          onclick={(event) => {
            if (value === n && event.detail > 0) {
              setValue(0);
              hover = 0;
            }
          }}
          class="sr-only"
        />
        <!-- A new key plays the little spring again when the rating is given. -->
        <Icon
          aria-hidden="true"
          class={cn(SIZES[size], "transition-colors", n <= shown ? tone : "text-line-strong", value === n && "animate-spring-in")}
        />
      </label>
    {/each}
  </div>
{/if}
