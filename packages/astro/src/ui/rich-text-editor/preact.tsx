/** @jsxImportSource preact */
import { codeStrokeIcon, linkSimpleStrokeIcon, listBulletStrokeIcon, listNumbersStrokeIcon, quotesLeftStrokeIcon, redoStrokeIcon, textBoldStrokeIcon, textH2StrokeIcon, textH3StrokeIcon, textItalicStrokeIcon, textStrikeStrokeIcon, textUnderlineStrokeIcon, undoStrokeIcon } from "@liteds/icons";
import { Editor } from "@tiptap/core";
import { Placeholder } from "@tiptap/extensions";
import { StarterKit } from "@tiptap/starter-kit";
import { useEffect, useReducer, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon, type LiteIcon } from "@/lib/icon";
import { Toolbar } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";
import { Button } from "../button/preact";
import { IconButton } from "../icon-button/preact";
import { Input } from "../input/preact";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/preact";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip/preact";
import { type Labels, LABELS, readLink, type RichTextEditorProps, richTextStyles, toolStyle } from "./rich-text-editor";

const TextH2StrokeIcon = createIcon(textH2StrokeIcon);
const TextH3StrokeIcon = createIcon(textH3StrokeIcon);
const TextBoldStrokeIcon = createIcon(textBoldStrokeIcon);
const TextItalicStrokeIcon = createIcon(textItalicStrokeIcon);
const TextUnderlineStrokeIcon = createIcon(textUnderlineStrokeIcon);
const TextStrikeStrokeIcon = createIcon(textStrikeStrokeIcon);
const ListBulletStrokeIcon = createIcon(listBulletStrokeIcon);
const ListNumbersStrokeIcon = createIcon(listNumbersStrokeIcon);
const QuotesLeftStrokeIcon = createIcon(quotesLeftStrokeIcon);
const CodeStrokeIcon = createIcon(codeStrokeIcon);
const UndoStrokeIcon = createIcon(undoStrokeIcon);
const RedoStrokeIcon = createIcon(redoStrokeIcon);
const LinkSimpleStrokeIcon = createIcon(linkSimpleStrokeIcon);

type Icon = LiteIcon;
const htmlOf = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML());
/** Draws again on every change of the editor: what is bold, what can be undone. */
function useEditorChanges(editor: Editor | null) {
  const [, draw] = useReducer((n: number, _: void) => n + 1, 0);
  useEffect(() => {
    const again = () => draw();
    editor?.on("transaction", again);
    return () => void editor?.off("transaction", again);
  }, [editor]);
}

/**
 * Text with headings, lists, links and emphasis, saved as HTML. The toolbar is one Tab stop; the usual shortcuts and
 * Markdown such as "- " or "## " work while people type. Clean the HTML on the server before you show it to others.
 */
export function RichTextEditor({
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "",
  disabled = false,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  labels,
  className,
}: RichTextEditorProps) {
  const l = { ...LABELS, ...labels };
  const place = useRef<HTMLDivElement>(null);
  const latest = useRef(onValueChange);
  latest.current = onValueChange;
  // The editor needs the page, so it starts in the browser.
  const [editor, setEditor] = useState<Editor | null>(null);
  useEffect(() => {
    const made = new Editor({
      element: place.current,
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
      onUpdate: ({ editor: now }) => latest.current?.(htmlOf(now)),
    });
    setEditor(made);
    return () => made.destroy();
  }, []);

  // A value from outside, such as a cleared form. What was just typed here is already in the editor.
  useEffect(() => {
    if (editor && value !== undefined && value !== htmlOf(editor)) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [editor, disabled]);

  return (
    <div
      data-slot="rich-text-editor"
      className={cn(
        "flex w-full flex-col rounded-md border border-line bg-bg transition-colors hover:border-line-strong has-[.ProseMirror:focus-visible]:border-link has-[.ProseMirror:focus-visible]:ring-1 has-[.ProseMirror:focus-visible]:ring-link",
        disabled && "pointer-events-none bg-muted opacity-50",
        className,
      )}
    >
      <EditorToolbar editor={editor} disabled={disabled} labels={l} />
      <div ref={place} className={cn(!editor && "min-h-32")} />
    </div>
  );
}
function EditorToolbar({ editor, disabled, labels: l }: { editor: Editor | null; disabled: boolean; labels: Labels }) {
  useEditorChanges(editor);
  const now = editor;
  const active = now && {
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
  };
  const run = () => editor?.chain().focus();
  const toggles: ({ name: keyof typeof LABELS & keyof NonNullable<typeof active>; Icon: Icon; press: () => void } | null)[] = [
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
  ];
  return (
    <TooltipProvider>
      <Toolbar.Root aria-label={l.toolbar} className="flex flex-wrap items-center gap-0.5 border-b border-line p-1">
        {toggles.map((toggle, i) =>
          toggle ? (
            <Tool key={toggle.name} label={l[toggle.name]} pressed={active?.[toggle.name] ?? false} disabled={disabled || !editor} onClick={toggle.press}>
              <toggle.Icon />
            </Tool>
          ) : (
            <Toolbar.Separator key={i} className="mx-1 h-5 w-px bg-line" />
          ),
        )}
        <LinkTool editor={editor} pressed={active?.link ?? false} disabled={disabled || !editor} labels={l} />
        <Toolbar.Separator className="mx-1 h-5 w-px bg-line" />
        <Tool label={l.undo} disabled={disabled || !active?.canUndo} onClick={() => run()?.undo().run()}>
          <UndoStrokeIcon />
        </Tool>
        <Tool label={l.redo} disabled={disabled || !active?.canRedo} onClick={() => run()?.redo().run()}>
          <RedoStrokeIcon />
        </Tool>
      </Toolbar.Root>
    </TooltipProvider>
  );
}
function Tool({ label, pressed, ...props }: Omit<ComponentProps<typeof IconButton>, "aria-label"> & { label: string; pressed?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toolbar.Button asChild>
          <IconButton size="sm" aria-label={label} aria-pressed={pressed} className={toolStyle(pressed)} {...props} />
        </Toolbar.Button>
      </TooltipTrigger>
      <TooltipContent aria-hidden="true">{label}</TooltipContent>
    </Tooltip>
  );
}
/** The link button and its small form: the address, Apply, and Remove when there is a link. */
function LinkTool({ editor, pressed, disabled, labels: l }: { editor: Editor | null; pressed: boolean; disabled: boolean; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const apply = (next: string) => {
    const chain = editor?.chain().focus().extendMarkRange("link");
    const link = readLink(next);
    if (!chain || !editor) return;
    if (link === "") chain.unsetLink().run();
    // With nothing selected, the address itself becomes the text.
    else if (editor.state.selection.empty && !pressed) chain.insertContent({ type: "text", text: next.trim(), marks: [{ type: "link", attrs: { href: link } }] }).run();
    else chain.setLink({ href: link }).run();
    setOpen(false);
  };
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setAddress((editor?.getAttributes("link").href as string | undefined) ?? "");
        setOpen(next);
      }}
    >
      <Toolbar.Button asChild>
        <PopoverTrigger asChild>
          <IconButton size="sm" aria-label={l.link} title={l.link} disabled={disabled} className={toolStyle(pressed)}>
            <LinkSimpleStrokeIcon />
          </IconButton>
        </PopoverTrigger>
      </Toolbar.Button>
      <PopoverContent aria-label={l.link} collisionPadding={16} onCloseAutoFocus={(event) => event.preventDefault()} className="w-72">
        {/* Not a form: the editor is often inside one, and forms can't be nested. */}
        <Input
          aria-label={l.address}
          placeholder="https://"
          inputMode="url"
          value={address}
          onChange={(event) => setAddress(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            event.stopPropagation();
            apply(address);
          }}
        />
        <div className="flex justify-end gap-2">
          {pressed && (
            <Button size="sm" variant="ghost" onClick={() => apply("")}>
              {l.removeLink}
            </Button>
          )}
          <Button size="sm" disabled={readLink(address) === ""} onClick={() => apply(address)}>
            {l.apply}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
