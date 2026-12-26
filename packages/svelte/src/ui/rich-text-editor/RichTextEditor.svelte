<script lang="ts">
  import { Editor } from "@tiptap/core";
  import { Placeholder } from "@tiptap/extensions";
  import { StarterKit } from "@tiptap/starter-kit";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import EditorToolbar from "./EditorToolbar.svelte";
  import { htmlOf, LABELS, type RichTextEditorProps, richTextStyles } from "./rich-text-editor";

  /**
   * Text with headings, lists, links and emphasis, saved as HTML. The toolbar is one Tab stop; the usual shortcuts and
   * Markdown such as "- " or "## " work while people type. Clean the HTML on the server before you show it to others.
   */
  let {
    defaultValue = "",
    onValueChange,
    placeholder = "",
    disabled = false,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    labels,
    class: className,
    value = $bindable(),
  }: RichTextEditorProps = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let element = $state<HTMLDivElement | null>(null);
  // The page is built on the server, where there is no editor yet.
  let editor = $state.raw<Editor | null>(null);
  /** Counts the changes, so the toolbar knows when to look again. */
  let changes = $state(0);
  onMount(() => {
    const now = new Editor({
      element,
      extensions: [
        StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
        Placeholder.configure({ placeholder }),
      ],
      content: value ?? defaultValue,
      editable: !disabled,
      editorProps: {
        attributes: {
          role: "textbox",
          "aria-multiline": "true",
          ...(ariaLabel && { "aria-label": ariaLabel }),
          ...(labelledBy && { "aria-labelledby": labelledBy }),
          class: cn(
            richTextStyles,
            "min-h-32 px-4 py-3 outline-none [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-fg-subtle [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
          ),
        },
      },
      onUpdate: ({ editor: now }) => setValue(htmlOf(now)),
      onTransaction: () => {
        changes += 1;
      },
    });
    editor = now;
    return () => now.destroy();
  });
  // A value from outside, such as a cleared form. What was just typed here is already in the editor.
  $effect(() => {
    if (editor && value !== undefined && value !== htmlOf(editor)) editor.commands.setContent(value, { emitUpdate: false });
  });
  $effect(() => {
    editor?.setEditable(!disabled, false);
  });
</script>

<div
  data-slot="rich-text-editor"
  class={cn(
    "flex w-full flex-col rounded-md border border-line bg-bg transition-colors hover:border-line-strong has-[.ProseMirror:focus-visible]:border-link has-[.ProseMirror:focus-visible]:ring-1 has-[.ProseMirror:focus-visible]:ring-link",
    disabled && "pointer-events-none bg-muted opacity-50",
    className,
  )}
>
  <EditorToolbar {editor} {changes} {disabled} labels={l} />
  <div bind:this={element} class={editor ? undefined : "min-h-32"}></div>
</div>
