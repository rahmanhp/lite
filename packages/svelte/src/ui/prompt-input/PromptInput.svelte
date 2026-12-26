<script lang="ts" module>
  let count = 0;
</script>

<script lang="ts">
  import { ArrowUpStrokeIcon, MicrophoneStrokeIcon, PlusStrokeIcon, StopSolidIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Attachment } from "../attachment";
  import { IconButton } from "../icon-button";
  import { LABELS, MAX_HEIGHT, type PromptFile, type PromptInputProps } from "./prompt-input";

  /**
   * Figma `Web / Prompt Input`: the field where people write to the assistant. Radius xl, `line-strong` border, a 2px
   * `ring` around the whole field on focus. Enter sends, Shift+Enter starts a new line, Escape stops a reply.
   */
  let {
    ref = $bindable(null),
    onValueChange,
    onFilesChange,
    onFileRetry,
    accept,
    status = "ready",
    onSend,
    onStop,
    onVoice,
    toolbar,
    message,
    disabled = false,
    labels,
    class: className,
    value = $bindable(),
    files = $bindable([]),
    ...rest
  }: WithRef<PromptInputProps, "form"> = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  const setFiles = (next: PromptFile[]) => {
    files = next;
    onFilesChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let field = $state<HTMLTextAreaElement | null>(null);
  let picker = $state<HTMLInputElement | null>(null);
  let list = $state<HTMLDivElement | null>(null);
  let removed: number | null = null;
  let dragging = $state(false);
  const writing = $derived(status === "writing");
  const canSend = $derived(
    !disabled && !writing && (value.trim() !== "" || files.length > 0) && files.every((file) => (file.status ?? "ready") === "ready"),
  );
  // The field grows with the text: from the height it has now to the height it needs.
  $effect(() => {
    void [value];
    return untrack(() => {
      const el = field;
      if (!el) return;
      const from = el.offsetHeight;
      el.style.height = "auto";
      const to = Math.min(el.scrollHeight, MAX_HEIGHT);
      if (!to) return;
      el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
      el.style.height = `${from}px`;
      void el.offsetHeight;
      el.style.height = `${to}px`;
    });
  });
  // After Remove, the focus goes to the next file, or to the field when none is left.
  $effect(() => {
    void [files.length];
    return untrack(() => {
      if (removed === null) return;
      const buttons = list?.querySelectorAll<HTMLElement>("[data-slot=attachment-remove]");
      const next = buttons?.length ? buttons[Math.min(removed, buttons.length - 1)] : field;
      removed = null;
      next?.focus();
    });
  });
  const add = (picked: FileList | null) => {
    if (!picked?.length || disabled) return;
    const added = Array.from(picked, (file) => {
      count += 1;
      return { id: `${id}${count}`, name: file.name, size: file.size, file };
    });
    setFiles([...files, ...added]);
    field?.focus();
  };
  const send = () => {
    if (!canSend) return;
    onSend?.();
    field?.focus();
  };
  const stop = () => {
    onStop?.();
    field?.focus();
  };
  const dropsFiles = (transfer: DataTransfer | null) => Boolean(onFilesChange) && transfer?.types.includes("Files");
</script>

<form
  bind:this={ref}
  data-slot="prompt-input"
  data-dragging={dragging || undefined}
  onsubmit={(event) => {
    event.preventDefault();
    send();
  }}
  ondragover={(event) => {
    if (!dropsFiles(event.dataTransfer)) return;
    event.preventDefault();
    dragging = !disabled;
  }}
  ondragleave={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) dragging = false;
  }}
  ondrop={(event) => {
    dragging = false;
    if (!dropsFiles(event.dataTransfer)) return;
    event.preventDefault();
    add(event.dataTransfer?.files ?? null);
  }}
  class={cn("flex w-full flex-col gap-2", className)}
  {...rest}
>
  <!-- A press on the empty space around the text goes to the field, as in a real text box. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    onmousedown={(event) => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      field?.focus();
    }}
    class={cn(
      "flex cursor-text flex-col gap-2.5 rounded-xl border border-line-strong bg-bg p-3 transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring",
      dragging && "border-link bg-primary-subtle",
      disabled && "cursor-not-allowed opacity-50",
    )}
  >
    {#if files.length > 0}
      <div bind:this={list} class="flex cursor-default flex-wrap gap-2">
        {#each files as file, i (file.id)}
          <Attachment
            name={file.name}
            size={file.size}
            src={file.src}
            status={file.status}
            progress={file.progress}
            onRetry={onFileRetry && (() => onFileRetry(file))}
            onRemove={onFilesChange &&
              (() => {
                removed = i;
                setFiles(files.filter((other) => other.id !== file.id));
              })}
          />
        {/each}
      </div>
    {/if}
    <textarea
      bind:value={() => value, setValue}
      bind:this={field}
      rows={1}
      {disabled}
      aria-label={l.field}
      aria-describedby={message ? `${id}-message` : undefined}
      placeholder={l.placeholder}
      onkeydown={(event) => {
        // While an input method is composing (Japanese, Chinese…), Enter picks a word: it must not send.
        if (event.isComposing) return;
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          send();
        } else if (event.key === "Escape" && writing) {
          event.preventDefault();
          stop();
        }
      }}
      onpaste={(event) => {
        if (!onFilesChange || event.clipboardData?.files.length === 0) return;
        event.preventDefault();
        add(event.clipboardData?.files ?? null);
      }}
      class="block w-full resize-none bg-transparent px-1 text-small text-fg transition-[height] duration-(--duration-spring-snappy) ease-spring-snappy outline-none placeholder:text-fg-subtle"
    ></textarea>
    <div class="flex cursor-default items-center gap-1">
      {#if onFilesChange}
        <IconButton size="sm" aria-label={l.add} {disabled} class="text-fg-muted" onclick={() => picker?.click()}>
          <PlusStrokeIcon />
        </IconButton>
        <input
          bind:this={picker}
          type="file"
          multiple
          hidden
          {accept}
          onchange={(event) => {
            add(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      {/if}
      <div class="flex min-w-0 flex-1 items-center gap-1">
        <Render node={toolbar} />
      </div>
      {#if onVoice}
        <IconButton size="sm" aria-label={l.voice} {disabled} class="text-fg-muted" onclick={onVoice}>
          <MicrophoneStrokeIcon />
        </IconButton>
      {/if}
      {#if writing}
        <IconButton size="sm" aria-label={l.stop} onclick={stop} class="rounded-full bg-inverse text-bg hover:bg-inverse/90">
          <StopSolidIcon />
        </IconButton>
      {:else}
        <IconButton
          size="sm"
          variant="primary"
          type="submit"
          aria-label={l.send}
          disabled={!canSend}
          class="rounded-full disabled:bg-muted disabled:text-fg-subtle disabled:opacity-100"
        >
          <ArrowUpStrokeIcon />
        </IconButton>
      {/if}
    </div>
  </div>
  <p id={`${id}-message`} role="status" class="px-1 text-caption text-fg-muted empty:hidden"><Render node={message} /></p>
</form>
