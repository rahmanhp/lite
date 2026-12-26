<script lang="ts">
  import { BackspaceStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { fill } from "../input-utils";
  import { type KeypadProps, KEYS, LABELS } from "./keypad";

  /** Big number keys for a PIN or an amount, on a phone, a kiosk or a till. The keys of a real keyboard work as well. */
  let {
    ref = $bindable(null),
    defaultValue = "",
    onValueChange,
    length,
    onComplete,
    invalid = false,
    disabled = false,
    decimal = false,
    extraKey,
    labels,
    class: className,
    "aria-label": ariaLabel,
    onkeydown,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<KeypadProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  const add = (key: string) => {
    if (disabled || (length !== undefined && value.length >= length)) return;
    if (key === "." && (value === "" || value.includes("."))) return;
    // An amount has no zeros in front; a code can.
    const next = length === undefined && value === "0" && key !== "." ? key : value + key;
    setValue(next);
    if (length !== undefined && next.length === length) onComplete?.(next);
  };
  const remove = () => {
    if (!disabled && value !== "") setValue(value.slice(0, -1));
  };
  const key =
    "flex h-14 cursor-pointer touch-manipulation items-center justify-center rounded-full text-h3 font-regular text-fg tabular-nums transition select-none hover:bg-muted active:scale-95 active:bg-line disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6";
</script>

<div
  bind:this={ref}
  role="group"
  data-slot="keypad"
  aria-label={ariaLabel ?? l.keypad}
  onkeydown={(event) => {
    onkeydown?.(event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^\d$/.test(event.key)) add(event.key);
    else if (decimal && (event.key === "." || event.key === ",")) add(".");
    else if (event.key === "Backspace") remove();
    else return;
    event.preventDefault();
  }}
  class={cn("flex w-64 max-w-full flex-col gap-5", className)}
  {...rest}
>
  {#if length !== undefined}
    <div class={cn("flex h-4 items-center justify-center gap-3.5", invalid && "animate-shake")}>
      <span id={`${id}-status`} role="status" class="sr-only">{fill(l.entered, { count: value.length, length })}</span>
      {#each { length }, i}
        <span
          aria-hidden="true"
          class={cn(
            "size-3 rounded-full border transition duration-(--duration-spring-snappy) ease-spring-snappy",
            invalid ? "border-danger" : i < value.length ? "border-primary" : "border-line-strong",
            i < value.length && (invalid ? "scale-110 bg-danger" : "scale-110 bg-primary"),
          )}
        ></span>
      {/each}
    </div>
  {/if}
  <div class="grid grid-cols-3 gap-x-4 gap-y-2">
    {#each KEYS as digit (digit)}
      <button type="button" {disabled} onclick={() => add(digit)} class={key}>{digit}</button>
    {/each}
    {#if decimal}
      <button type="button" aria-label={l.point} {disabled} onclick={() => add(".")} class={key}>.</button>
    {:else}
      <span class="flex items-center justify-center">
        <Render node={extraKey} />
      </span>
    {/if}
    <button type="button" {disabled} onclick={() => add("0")} class={key}>0</button>
    <button type="button" aria-label={l.delete} disabled={disabled || value === ""} onclick={remove} class={key}>
      <BackspaceStrokeIcon aria-hidden="true" />
    </button>
  </div>
</div>
