import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from "@angular/core";
import {
  codeStrokeIcon,
  linkSimpleStrokeIcon,
  listBulletStrokeIcon,
  listNumbersStrokeIcon,
  quotesLeftStrokeIcon,
  redoStrokeIcon,
  textBoldStrokeIcon,
  textH2StrokeIcon,
  textH3StrokeIcon,
  textItalicStrokeIcon,
  textStrikeStrokeIcon,
  textUnderlineStrokeIcon,
  undoStrokeIcon,
} from "@liteds/icons-angular";
import { Editor } from "@tiptap/core";
import { Placeholder } from "@tiptap/extensions";
import { StarterKit } from "@tiptap/starter-kit";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, watch } from "@/lib/reactive";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/lib/toolbar";
import { Button } from "./button";
import { IconButton, type IconButtonSize, iconButtonVariants } from "./icon-button";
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

/** The look of the text, for the editor and for a page that shows the saved HTML. */
export const richTextStyles =
  "text-small text-fg wrap-anywhere [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line-strong [&_blockquote]:pl-3 [&_blockquote]:text-fg-muted [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-code [&_h2]:text-h4 [&_h3]:text-h6 [&_hr]:border-line [&_li>p]:my-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:rounded-md [&_pre]:bg-surface [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&>*+*]:mt-2.5 [&>*+h2]:mt-5 [&>*+h3]:mt-4";

const htmlOf = (editor: Pick<Editor, "isEmpty" | "getHTML">) => (editor.isEmpty ? "" : editor.getHTML());

/** "example.com" means a website; only addresses that open a page or a mail are kept. */
function readLink(text: string) {
  const link = text.trim();
  if (link === "") return "";
  if (/^(https?:|mailto:)/i.test(link)) return link;
  return /^[a-z][a-z\d+.-]*:(?!\d)/i.test(link) ? "" : `https://${link}`;
}

const toolStyle = (pressed?: boolean) =>
  cn("text-fg-muted hover:text-fg", pressed && "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link");

@Component({
  selector: "[liteRichTextEditorTool]",
  imports: [Portal, TooltipContent],
  hostDirectives: [Tooltip, TooltipTrigger, ToolbarButton],
  host: { "[attr.aria-label]": "label()", "[attr.aria-pressed]": "pressed()" },
  template: `
    <ng-content />
    <div *litePortal liteTooltipContent aria-hidden="true">{{ label() }}</div>
  `,
})
class Tool extends IconButton {
  readonly label = input.required<string>();
  readonly pressed = input<boolean>();
  override readonly size = input<IconButtonSize>("sm");
  protected override readonly classes = computed(() =>
    cn(iconButtonVariants({ variant: this.variant(), size: this.size() }), toolStyle(this.pressed())),
  );
}

/** The link button and its small form: the address, Apply, and Remove when there is a link. */
@Component({
  selector: "lite-rich-text-editor-link-tool",
  imports: [Button, Icon, IconButton, Input, PopoverContent, PopoverTrigger, Portal, ToolbarButton],
  host: { style: "display: contents" },
  hostDirectives: [Popover],
  template: `
    <button
      litePopoverTrigger
      liteToolbarButton
      liteIconButton
      size="sm"
      [aria-label]="labels().link"
      [attr.title]="labels().link"
      [attr.disabled]="disabled() ? '' : null"
      [class]="toolStyle(pressed())"
    >
      <svg [liteIcon]="linkSimpleStrokeIcon"></svg>
    </button>

    <div
      *litePortal
      litePopoverContent
      [aria-label]="labels().link"
      [collisionPadding]="16"
      (closeAutoFocus)="$event.preventDefault()"
      class="w-72"
    >
      <!-- Not a form: the editor is often inside one, and forms can't be nested. -->
      <input
        liteInput
        [(value)]="address"
        [aria-label]="labels().address"
        placeholder="https://"
        inputmode="url"
        (keydown)="onInputKeydown($event)"
      />
      <div class="flex justify-end gap-2">
        @if (pressed()) {
          <button liteButton size="sm" variant="ghost" (click)="apply('')">{{ labels().removeLink }}</button>
        }
        <button liteButton size="sm" [attr.disabled]="readLink(address()) === '' ? '' : null" (click)="apply(address())">
          {{ labels().apply }}
        </button>
      </div>
    </div>
  `,
})
class LinkTool {
  protected readonly popover = inject(Popover);
  readonly editor = input.required<Editor | null>();
  readonly pressed = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input.required<Labels>();
  protected readonly address = signal("");
  protected apply(next: string) {
    const editor = this.editor();
    const chain = editor?.chain().focus().extendMarkRange("link");
    const link = readLink(next);
    if (!chain || !editor) return;
    if (link === "") chain.unsetLink().run();
    // With nothing selected, the address itself becomes the text.
    else if (editor.state.selection.empty && !this.pressed())
      chain.insertContent({ type: "text", text: next.trim(), marks: [{ type: "link", attrs: { href: link } }] }).run();
    else chain.setLink({ href: link }).run();
    this.popover.setOpen(false);
  }
  constructor() {
    watch(
      () => this.popover.open(),
      (open) => open && this.address.set((this.editor()?.getAttributes("link")["href"] as string | undefined) ?? ""),
    );
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    this.apply(this.address());
  }
  protected readonly toolStyle = toolStyle;
  protected readonly linkSimpleStrokeIcon = linkSimpleStrokeIcon;
  protected readonly readLink = readLink;
}

type Active = Record<
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "link"
  | "canUndo"
  | "canRedo",
  boolean
>;
type Toggle = { name: Exclude<keyof Active, "canUndo" | "canRedo">; icon: string; press: () => void };

@Component({
  selector: "[liteRichTextEditorEditorToolbar]",
  imports: [Icon, LinkTool, Tool, ToolbarSeparator],
  host: { "[attr.aria-label]": "ariaLabel() ?? labels().toolbar", class: "flex flex-wrap items-center gap-0.5 border-b border-line p-1" },
  hostDirectives: [TooltipProvider, Toolbar],
  template: `
    @for (toggle of toggles; track toggle ? toggle.name : $index; let i = $index) {
      @if (toggle) {
        <button
          liteRichTextEditorTool
          [label]="labels()[toggle.name]"
          [pressed]="active()?.[toggle.name] ?? false"
          [attr.disabled]="disabled() || !editor() ? '' : null"
          (click)="toggle.press()"
        >
          <svg [liteIcon]="toggle.icon"></svg>
        </button>
      } @else {
        <div liteToolbarSeparator aria-orientation="vertical" class="mx-1 h-5 w-px bg-line"></div>
      }
    }
    <lite-rich-text-editor-link-tool
      [editor]="editor()"
      [pressed]="active()?.link ?? false"
      [disabled]="disabled() || !editor()"
      [labels]="labels()"
    ></lite-rich-text-editor-link-tool>
    <div liteToolbarSeparator aria-orientation="vertical" class="mx-1 h-5 w-px bg-line"></div>
    <button
      liteRichTextEditorTool
      [label]="labels().undo"
      [attr.disabled]="disabled() || !active()?.canUndo ? '' : null"
      (click)="run()?.undo().run()"
    >
      <svg [liteIcon]="undoStrokeIcon"></svg>
    </button>
    <button
      liteRichTextEditorTool
      [label]="labels().redo"
      [attr.disabled]="disabled() || !active()?.canRedo ? '' : null"
      (click)="run()?.redo().run()"
    >
      <svg [liteIcon]="redoStrokeIcon"></svg>
    </button>
  `,
})
class EditorToolbar {
  readonly editor = input.required<Editor | null>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input.required<Labels>();
  /** Goes up on every change in the editor. */
  readonly version = input.required<number>();
  protected readonly active = computed<Active | null>(() => {
    const editor = this.editor();
    this.version();
    return (
      editor && {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        underline: editor.isActive("underline"),
        strike: editor.isActive("strike"),
        code: editor.isActive("code"),
        heading2: editor.isActive("heading", { level: 2 }),
        heading3: editor.isActive("heading", { level: 3 }),
        bulletList: editor.isActive("bulletList"),
        orderedList: editor.isActive("orderedList"),
        blockquote: editor.isActive("blockquote"),
        link: editor.isActive("link"),
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
      }
    );
  });
  protected run() {
    return this.editor()?.chain().focus();
  }
  protected readonly toggles: (Toggle | null)[] = [
    { name: "heading2", icon: textH2StrokeIcon, press: () => this.run()?.toggleHeading({ level: 2 }).run() },
    { name: "heading3", icon: textH3StrokeIcon, press: () => this.run()?.toggleHeading({ level: 3 }).run() },
    null,
    { name: "bold", icon: textBoldStrokeIcon, press: () => this.run()?.toggleBold().run() },
    { name: "italic", icon: textItalicStrokeIcon, press: () => this.run()?.toggleItalic().run() },
    { name: "underline", icon: textUnderlineStrokeIcon, press: () => this.run()?.toggleUnderline().run() },
    { name: "strike", icon: textStrikeStrokeIcon, press: () => this.run()?.toggleStrike().run() },
    null,
    { name: "bulletList", icon: listBulletStrokeIcon, press: () => this.run()?.toggleBulletList().run() },
    { name: "orderedList", icon: listNumbersStrokeIcon, press: () => this.run()?.toggleOrderedList().run() },
    { name: "blockquote", icon: quotesLeftStrokeIcon, press: () => this.run()?.toggleBlockquote().run() },
    { name: "code", icon: codeStrokeIcon, press: () => this.run()?.toggleCode().run() },
  ];
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly undoStrokeIcon = undoStrokeIcon;
  protected readonly redoStrokeIcon = redoStrokeIcon;
}

/**
 * Text with headings, lists, links and emphasis, saved as HTML. The toolbar is one Tab stop; the usual shortcuts and
 * Markdown such as "- " or "## " work while people type. Clean the HTML on the server before you show it to others.
 */
@Component({
  selector: "[liteRichTextEditor]",
  imports: [EditorToolbar],
  host: {
    "[attr.placeholder]": "null",
    "[attr.aria-label]": "null",
    "[attr.aria-labelledby]": "null",
    "data-slot": "rich-text-editor",
    "[class]": "classes()",
  },
  template: `
    <div liteRichTextEditorEditorToolbar [editor]="editor()" [version]="version()" [disabled]="disabled()" [labels]="l()"></div>
    <div #area [class]="editor() ? '' : 'min-h-32'"></div>
  `,
})
export class RichTextEditor {
  /** HTML. An empty editor gives an empty string. */
  readonly value = model<string>();
  readonly placeholder = input("");
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly labels = input<Partial<Labels>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly areaRef = viewChild<unknown, ElementRef<HTMLElement>>("area", { read: ElementRef });
  private readonly area = elementOf(this.areaRef);
  /** There is no editor on the server. */
  protected readonly editor = signal<Editor | null>(null);
  protected readonly version = signal(0);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full flex-col rounded-md border border-line bg-bg transition-colors hover:border-line-strong has-[.ProseMirror:focus-visible]:border-link has-[.ProseMirror:focus-visible]:ring-1 has-[.ProseMirror:focus-visible]:ring-link",
      this.disabled() && "pointer-events-none bg-muted opacity-50",
      this.userClass(),
    ),
  );
  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const editor = new Editor({
        element: this.area(),
        extensions: [
          StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https" } }),
          Placeholder.configure({ placeholder: () => this.placeholder() }),
        ],
        content: this.value() ?? "",
        editable: !this.disabled(),
        editorProps: {
          attributes: () => ({
            role: "textbox",
            "aria-multiline": "true",
            ...(this.ariaLabel() && { "aria-label": this.ariaLabel() }),
            ...(this.ariaLabelledby() && { "aria-labelledby": this.ariaLabelledby() }),
            class: cn(
              richTextStyles,
              "min-h-32 px-4 py-3 outline-none [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-fg-subtle [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
            ),
          }),
        },
        onUpdate: ({ editor: now }) => this.value.set(htmlOf(now)),
        onTransaction: () => this.version.update((n) => n + 1),
      });
      this.editor.set(editor);
      destroyRef.onDestroy(() => editor.destroy());
    });
    // A value from outside, such as a cleared form. What was just typed here is already in the editor.
    watch(
      () => this.value(),
      (next) => {
        const now = this.editor();
        if (now && next !== undefined && next !== htmlOf(now)) now.commands.setContent(next, { emitUpdate: false });
      },
    );
    watch(
      () => this.disabled(),
      (next) => this.editor()?.setEditable(!next, false),
    );
  }
}
