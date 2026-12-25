"use client";

import {
  CodeStrokeIcon,
  LinkSimpleStrokeIcon,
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
} from "@liteds/icons-react";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Toolbar } from "radix-ui";
import { useEffect, useState, type ComponentProps, type ComponentType, type SVGProps } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

const LABELS = {
  toolbar: "Formatting",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  heading2: "Heading",
  heading3: "Subheading",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  blockquote: "Quote",
  code: "Code",
  link: "Link",
  address: "Web address",
  apply: "Apply",
  removeLink: "Remove",
  undo: "Undo",
  redo: "Redo",
};
type Labels = typeof LABELS;
type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export type RichTextEditorProps = {
  /** HTML. An empty editor gives an empty string. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  labels?: Partial<Labels>;
  className?: string;
};

/** The look of the text, for the editor and for a page that shows the saved HTML. */
export const richTextStyles =
  "text-small text-fg wrap-anywhere [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line-strong [&_blockquote]:pl-3 [&_blockquote]:text-fg-muted [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-code [&_h2]:text-h4 [&_h3]:text-h6 [&_hr]:border-line [&_li>p]:my-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:rounded-md [&_pre]:bg-surface [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&>*+*]:mt-2.5 [&>*+h2]:mt-5 [&>*+h3]:mt-4";

const htmlOf = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML());
/** "example.com" means a website; only addresses that open a page or a mail are kept. */
function readLink(text: string) {
  const link = text.trim();
  if (link === "") return "";
  if (/^(https?:|mailto:)/i.test(link)) return link;
  return /^[a-z][a-z\d+.-]*:(?!\d)/i.test(link) ? "" : `https://${link}`;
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
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value ?? defaultValue,
    editable: !disabled,
    // The page is built on the server, where there is no editor yet.
    immediatelyRender: false,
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
    onUpdate: ({ editor: now }) => onValueChange?.(htmlOf(now)),
  });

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
      {editor ? <EditorContent editor={editor} /> : <div className="min-h-32" />}
    </div>
  );
}

function EditorToolbar({ editor, disabled, labels: l }: { editor: Editor | null; disabled: boolean; labels: Labels }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: now }) =>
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
      },
  });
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

const toolStyle = (pressed?: boolean) => cn("text-fg-muted hover:text-fg", pressed && "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link");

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
          onChange={(event) => setAddress(event.target.value)}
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
