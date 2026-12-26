<script lang="ts">
  import {
    CodeStrokeIcon,
    ListBulletStrokeIcon,
    ListNumbersStrokeIcon,
    QuotesLeftStrokeIcon,
    RedoStrokeIcon,
    TextBoldStrokeIcon,
    TextH2StrokeIcon,
    TextH3StrokeIcon,
    TextItalicStrokeIcon,
    TextStrikeStrokeIcon,
    TextUnderlineStrokeIcon,
    UndoStrokeIcon,
  } from "@liteds/icons-svelte";
  import type { Editor } from "@tiptap/core";
  import { Separator, Toolbar } from "bits-ui";
  import { TooltipProvider } from "../tooltip";
  import LinkTool from "./LinkTool.svelte";
  import { type Icon, type Labels, LABELS } from "./rich-text-editor";
  import Tool from "./Tool.svelte";

  let { editor, changes, disabled, labels: l }: { editor: Editor | null; changes: number; disabled: boolean; labels: Labels } = $props();

  const active = $derived.by(() => {
    // The editor is not reactive: `changes` says that it is another now.
    void changes;
    const now = editor;
    return (
      now && {
        bold: now.isActive("bold"),
        italic: now.isActive("italic"),
        underline: now.isActive("underline"),
        strike: now.isActive("strike"),
        code: now.isActive("code"),
        heading2: now.isActive("heading", { level: 2 }),
        heading3: now.isActive("heading", { level: 3 }),
        bulletList: now.isActive("bulletList"),
        orderedList: now.isActive("orderedList"),
        blockquote: now.isActive("blockquote"),
        link: now.isActive("link"),
        canUndo: now.can().undo(),
        canRedo: now.can().redo(),
      }
    );
  });
  const run = () => editor?.chain().focus();
  const toggles: ({ name: keyof typeof LABELS & keyof NonNullable<typeof active>; Icon: Icon; press: () => void } | null)[] = $derived([
    { name: "heading2", Icon: TextH2StrokeIcon, press: () => run()?.toggleHeading({ level: 2 }).run() },
    { name: "heading3", Icon: TextH3StrokeIcon, press: () => run()?.toggleHeading({ level: 3 }).run() },
    null,
    { name: "bold", Icon: TextBoldStrokeIcon, press: () => run()?.toggleBold().run() },
    { name: "italic", Icon: TextItalicStrokeIcon, press: () => run()?.toggleItalic().run() },
    { name: "underline", Icon: TextUnderlineStrokeIcon, press: () => run()?.toggleUnderline().run() },
    { name: "strike", Icon: TextStrikeStrokeIcon, press: () => run()?.toggleStrike().run() },
    null,
    { name: "bulletList", Icon: ListBulletStrokeIcon, press: () => run()?.toggleBulletList().run() },
    { name: "orderedList", Icon: ListNumbersStrokeIcon, press: () => run()?.toggleOrderedList().run() },
    { name: "blockquote", Icon: QuotesLeftStrokeIcon, press: () => run()?.toggleBlockquote().run() },
    { name: "code", Icon: CodeStrokeIcon, press: () => run()?.toggleCode().run() },
  ]);
</script>

<TooltipProvider>
  <Toolbar.Root aria-label={l.toolbar} class="flex flex-wrap items-center gap-0.5 border-b border-line p-1">
    {#each toggles as toggle}
      {#if toggle}
        <Tool label={l[toggle.name]} pressed={active?.[toggle.name] ?? false} disabled={disabled || !editor} onclick={toggle.press}>
          <toggle.Icon />
        </Tool>
      {:else}
        <Separator.Root orientation="vertical" class="mx-1 h-5 w-px bg-line" />
      {/if}
    {/each}
    <LinkTool {editor} pressed={active?.link ?? false} disabled={disabled || !editor} labels={l} />
    <Separator.Root orientation="vertical" class="mx-1 h-5 w-px bg-line" />
    <Tool label={l.undo} disabled={disabled || !active?.canUndo} onclick={() => run()?.undo().run()}>
      <UndoStrokeIcon />
    </Tool>
    <Tool label={l.redo} disabled={disabled || !active?.canRedo} onclick={() => run()?.redo().run()}>
      <RedoStrokeIcon />
    </Tool>
  </Toolbar.Root>
</TooltipProvider>
