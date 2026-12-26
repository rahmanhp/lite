import type { Editor } from "@tiptap/core";
import { cn } from "@/lib/cn";
import type { IconComponent } from "@/lib/node";

export const LABELS = {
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

export type Labels = typeof LABELS;

export type Icon = IconComponent;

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
  class?: string;
};

/** The look of the text, for the editor and for a page that shows the saved HTML. */
export const richTextStyles =
  "text-small text-fg wrap-anywhere [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line-strong [&_blockquote]:pl-3 [&_blockquote]:text-fg-muted [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-code [&_h2]:text-h4 [&_h3]:text-h6 [&_hr]:border-line [&_li>p]:my-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:rounded-md [&_pre]:bg-surface [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&>*+*]:mt-2.5 [&>*+h2]:mt-5 [&>*+h3]:mt-4";

export const htmlOf = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML());

/** "example.com" means a website; only addresses that open a page or a mail are kept. */
export function readLink(text: string) {
  const link = text.trim();
  if (link === "") return "";
  if (/^(https?:|mailto:)/i.test(link)) return link;
  return /^[a-z][a-z\d+.-]*:(?!\d)/i.test(link) ? "" : `https://${link}`;
}

export const toolStyle = (pressed?: boolean) =>
  cn("text-fg-muted hover:text-fg", pressed && "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link");
