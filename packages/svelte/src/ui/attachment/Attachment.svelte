<script lang="ts">
  import {
    ArrowClockwiseStrokeIcon,
    CancelStrokeIcon,
    FileTextStrokeIcon,
    ImageStrokeIcon,
    WarningCircleStrokeIcon,
  } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Spinner } from "../spinner";
  import { type AttachmentProps, formatSize, IMAGES, LABELS } from "./attachment";

  /**
   * Figma `Web / Attachment`: a file or an image that goes with a message. 240px, radius lg, a 40px preview, then the
   * name and one line with the type and size or the state of the upload.
   */
  let {
    ref = $bindable(null),
    name,
    type,
    size,
    src,
    status = "ready",
    progress,
    onRemove,
    onRetry,
    labels,
    class: className,
    ...rest
  }: WithRef<AttachmentProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const image = $derived(Boolean(src) || IMAGES.test(name));
  const dot = $derived(name.lastIndexOf("."));
  // The part that always stays visible: the extension and the two characters before it.
  const cut = $derived(dot > 0 ? Math.max(0, dot - 2) : name.length);
  const kind = $derived(type ?? (image ? l.image : dot > 0 ? name.slice(dot + 1).toUpperCase() : undefined));
  const failed = $derived(status === "error");
  const details = $derived(
    failed
      ? l.error
      : status === "uploading"
        ? l.uploading(progress)
        : [kind, size === undefined ? undefined : formatSize(size)].filter(Boolean).join(" · "),
  );
  // Only an upload that was seen here is announced when it ends, not every file of an old message.
  let uploaded = $state(false);
  $effect.pre(() => {
    if (status === "uploading") uploaded = true;
  });
  const news = $derived(failed ? `${name}, ${l.error}` : status === "ready" && uploaded ? l.uploaded(name) : "");
  const button =
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-3.5";
</script>

<div
  bind:this={ref}
  data-slot="attachment"
  data-status={status}
  role="group"
  aria-label={[name, details].filter(Boolean).join(", ")}
  class={cn(
    "flex w-60 max-w-full animate-spring-in items-center gap-2.5 rounded-lg border bg-bg p-2",
    failed ? "border-danger" : "border-line",
    className,
  )}
  {...rest}
>
  <span
    aria-hidden="true"
    class={cn(
      "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md [&_svg]:size-5",
      failed ? "bg-danger-subtle text-danger" : image && status === "ready" ? "bg-primary-subtle text-link" : "bg-muted text-fg-muted",
    )}
  >
    {#if status === "uploading"}
      <Spinner size={20} class="[&_circle]:stroke-line-strong" />
    {:else if failed}
      <WarningCircleStrokeIcon />
    {:else if src}
      <img {src} alt="" class="size-full object-cover" />
    {:else if image}
      <ImageStrokeIcon />
    {:else}
      <FileTextStrokeIcon />
    {/if}
  </span>
  <span class="flex min-w-0 flex-1 flex-col gap-0.5">
    <span title={name} class="flex text-small font-medium text-fg">
      <span class="truncate">{name.slice(0, cut)}</span>
      <span class="shrink-0">{name.slice(cut)}</span>
    </span>
    {#if details}
      <span class={cn("truncate text-caption", failed ? "text-danger" : "text-fg-muted")}>{details}</span>
    {/if}
  </span>
  {#if failed && onRetry}
    <button type="button" aria-label={l.retry(name)} onclick={onRetry} class={button}>
      <ArrowClockwiseStrokeIcon aria-hidden="true" />
    </button>
  {/if}
  {#if onRemove}
    <button type="button" data-slot="attachment-remove" aria-label={l.remove(name)} onclick={onRemove} class={button}>
      <CancelStrokeIcon aria-hidden="true" />
    </button>
  {/if}
  <span role="status" class="sr-only">{news}</span>
</div>
