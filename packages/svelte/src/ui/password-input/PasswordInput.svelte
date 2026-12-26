<script lang="ts">
  import { CheckStrokeIcon, CircleStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fieldAction, fieldBox, fieldSizes, fieldText } from "../input-utils";
  import { LABELS, type PasswordInputProps, TONES } from "./password-input";

  /** A password field with a button to show the text, a Caps Lock note, and rules with a strength bar when you set them. */
  let {
    ref = $bindable(null),
    defaultValue = "",
    onValueChange,
    size = "md",
    rules,
    labels,
    class: className,
    autocomplete = rules ? "new-password" : "current-password",
    onkeyup,
    onblur,
    "aria-describedby": describedBy,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<PasswordInputProps, "input"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  let shown = $state(false);
  let caps = $state(false);
  const met = $derived((rules ?? []).map((rule) => new RegExp(rule.pattern, "u").test(value)));
  const count = $derived(met.filter(Boolean).length);
  // 0 to 4 bars: none while empty, all of them only when every rule is met.
  const bars = $derived(value === "" || !rules ? 0 : Math.max(1, Math.floor((count / rules.length) * 4)));
</script>

<div data-slot="password-input" class={cn("flex w-full flex-col gap-2", className)}>
  <div class={cn(fieldBox, fieldSizes[size])}>
    <input
      bind:this={ref}
      bind:value={() => value, setValue}
      type={shown ? "text" : "password"}
      {autocomplete}
      autocapitalize="none"
      autocorrect="off"
      spellcheck={false}
      onkeyup={(event) => {
        onkeyup?.(event);
        caps = event.getModifierState?.("CapsLock") ?? false;
      }}
      onblur={(event) => {
        onblur?.(event);
        caps = false;
      }}
      aria-describedby={[describedBy, rules && `${id}-rules`].filter(Boolean).join(" ") || undefined}
      class={cn(fieldText, "pl-3")}
      {...rest}
    /><button
      type="button"
      aria-label={shown ? l.hide : l.show}
      disabled={rest.disabled}
      onclick={() => (shown = !shown)}
      class={cn(fieldAction, "mx-1.5")}
    >
      {#if shown}
        <EyeSlashStrokeIcon aria-hidden="true" />
      {:else}
        <EyeStrokeIcon aria-hidden="true" />
      {/if}
    </button>
  </div>
  <p role="status" class="text-caption text-warning empty:hidden">{caps ? l.capsLock : ""}</p>
  {#if rules}
    <div class="flex items-center gap-3">
      <div
        role="meter"
        aria-label={l.strength}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={bars}
        aria-valuetext={bars ? l.levels[bars - 1] : undefined}
        class="flex flex-1 gap-1"
      >
        {#each [1, 2, 3, 4] as bar (bar)}
          <span class="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              class={cn(
                "block h-full origin-left rounded-full transition duration-(--duration-slower)",
                bar <= bars ? "scale-x-100" : "scale-x-0",
                TONES[Math.max(bars, 1) - 1],
              )}
            ></span>
          </span>
        {/each}
      </div>
      {#if bars > 0}
        <span aria-hidden="true" class="text-caption text-fg-muted">{l.levels[bars - 1]}</span>
      {/if}
    </div>
    <ul id={`${id}-rules`} role="list" class="flex flex-col gap-1">
      {#each rules as rule, i (rule.label)}
        <li class={cn("flex items-center gap-1.5 text-caption transition-colors", met[i] ? "text-fg" : "text-fg-muted")}>
          {#if met[i]}
            <CheckStrokeIcon aria-hidden="true" class="size-3.5 shrink-0 animate-spring-in text-success" />
          {:else}
            <CircleStrokeIcon aria-hidden="true" class="size-3.5 shrink-0" />
          {/if}
          {rule.label}
          <span class="sr-only">, {met[i] ? l.met : l.notMet}</span>
        </li>
      {/each}
    </ul>
  {/if}
</div>
