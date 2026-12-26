<script lang="ts">
  import { CancelStrokeIcon, CheckStrokeIcon, MicrophoneStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { IconButton } from "../icon-button";
  import { Spinner } from "../spinner";
  import Timer from "./Timer.svelte";
  import { LABELS, type VoiceInputProps } from "./voice-input";
  import Waveform from "./Waveform.svelte";

  /**
   * Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and
   * Finish, then a spinner while the words are written down. Escape cancels. You start the microphone, it shows the state.
   */
  let {
    status = "idle",
    stream,
    level,
    onStart,
    onCancel,
    onFinish,
    error,
    disabled = false,
    labels,
    class: className,
    ...rest
  }: VoiceInputProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  let root = $state<HTMLDivElement | null>(null);
  let used = false;
  const listening = $derived(status === "listening");
  const processing = $derived(status === "processing");
  const bar = $derived(listening || processing);
  // The buttons change with the state: the focus goes to Finish, and back to the microphone at the end.
  $effect(() => {
    if (!used) return;
    if (status === "processing") root?.focus({ preventScroll: true });
    else root?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true });
    if (status !== "listening" && status !== "processing") used = false;
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={root}
  data-slot="voice-input"
  data-status={status}
  role="group"
  aria-label={status === "listening" || status === "processing" ? l[status] : l.start}
  tabindex={-1}
  onkeydown={(event) => {
    if (event.key !== "Escape" || !listening) return;
    event.stopPropagation();
    onCancel?.();
  }}
  class={cn("flex w-full items-center gap-2.5 outline-none", className)}
  {...rest}
>
  <div
    class={cn(
      "flex h-11 shrink-0 items-center overflow-hidden rounded-full transition-[width,background-color] duration-(--duration-spring-snappy) ease-spring-snappy",
      bar ? "w-full max-w-100 shrink bg-muted" : "w-11",
    )}
  >
    {#if bar}
      <div class="flex w-full min-w-0 animate-fade-in items-center gap-3 px-1.5">
        {#if listening}
          <IconButton size="sm" aria-label={l.cancel} onclick={onCancel} class="rounded-full hover:bg-line">
            <CancelStrokeIcon />
          </IconButton>
          <Waveform {stream} {level} />
          <Timer />
          <IconButton size="sm" variant="primary" data-main="" aria-label={l.finish} onclick={onFinish} class="rounded-full">
            <CheckStrokeIcon />
          </IconButton>
        {:else}
          <span class="flex items-center gap-2.5 px-2.5 text-small text-fg-muted">
            <Spinner size={16} class="[&_circle]:stroke-line-strong" />
            {l.processing}
          </span>
        {/if}
      </div>
    {:else}
      <IconButton
        size="lg"
        variant="primary"
        data-main=""
        aria-label={status === "error" ? l.retry : l.start}
        {disabled}
        onclick={() => {
          used = true;
          onStart?.();
        }}
        class="rounded-full"
      >
        <MicrophoneStrokeIcon />
      </IconButton>
    {/if}
  </div>
  {#if status === "error"}
    <p class="flex min-w-0 items-start gap-1.5 text-small text-danger">
      <WarningCircleStrokeIcon aria-hidden="true" class="mt-0.5 size-4 shrink-0" />
      {error ?? l.error}
    </p>
  {/if}
  <span role="status" class="sr-only">
    {listening ? l.listening : processing ? l.processing : status === "error" ? (error ?? l.error) : ""}
  </span>
</div>
