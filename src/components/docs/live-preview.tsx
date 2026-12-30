import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { componentPages } from "@/content/component-pages";
import { DOC_CONTENT } from "@/content/docs";
import { en as copy } from "@/content/en";
import { DEVICES, partHint, pictureNote } from "@/content/previews";
import { cn } from "@/lib/cn";
import { looksLikeWeb } from "@/lib/component-pages";
import type { DocEntry } from "@/lib/docs-nav";
import { drawingOf } from "@/lib/platforms";
import { PREVIEWS } from "./previews";
import { type FramePart, PreviewFrame } from "./preview-frame";

type LiveDemoProps = { className?: string; children: ReactNode };

/** The live part of a `LivePreview`; what follows it there is the code. */
export function LiveDemo({ className, children }: LiveDemoProps) {
  return <div className={cn("flex w-full min-w-0 flex-wrap items-center justify-center gap-4", className)}>{children}</div>;
}

/** `#card-title` is short for the element with that `data-slot`. */
export const selector = (match: string) => match.replace(/#([\w-]+)/g, '[data-slot="$1"]');

const partsOf = (slug: string): FramePart[] => (componentPages[slug]?.parts ?? []).map(([match, name, text]) => ({ match: selector(match), name, text }));

/** The demo of the page of a Web component, for the picture on the pages of the platforms that don't run in a browser. */
async function webDemo(slug: string) {
  const { default: Content } = await DOC_CONTENT[`components/web/${slug}`]();
  let demo: ReactNode = null;
  const find = (node: ReactNode): void =>
    Children.forEach(node, (child) => {
      if (demo || !isValidElement<{ children?: ReactNode }>(child)) return;
      if (child.type === LiveDemo) demo = child;
      else find(child.props.children);
    });
  // Nothing but the demo is drawn, so the parts that need to know their page can stay empty.
  const none = () => null;
  find(Content({ components: { LiveDemo, LivePreview: none, WhenToUse: none, PromptSection: none, MoreComponents: none } }) as ReactElement);
  return demo;
}

/** Overlays are closed in their own demo, so a picture of them is the drawing of the tile, which is open. */
const CLOSED = ["alert-dialog", "coachmark", "color-picker", "combobox", "context-menu", "country-picker", "date-picker", "dialog", "dropdown-menu", "emoji-picker", "hover-card", "lightbox", "model-picker", "popover", "sheet", "toast", "tooltip"];

/**
 * The top of a component page: the component at work, or a picture of it on a platform that doesn't run in a browser, with
 * the code of the page behind the other tab.
 */
export async function LivePreview({ entry, label, children }: { entry: DocEntry; label?: string; children: ReactNode }) {
  const { slug } = entry;
  const platform = entry.platform!;
  const web = platform === "web";
  const nodes = Children.toArray(children);
  const isDemo = (node: ReactNode) => isValidElement(node) && node.type === LiveDemo;
  const demo = web ? nodes.find(isDemo) : looksLikeWeb(entry) && !CLOSED.includes(slug) ? await webDemo(slug) : null;
  return (
    <PreviewFrame
      label={label ?? copy.docs.generated.drawing(entry.label)}
      devices={DEVICES[platform]}
      parts={demo ? partsOf(slug) : []}
      hint={partHint}
      note={web ? undefined : pictureNote[demo ? "same" : "drawn"][platform]}
      picture={!web}
      platform={platform}
      // The code box of the page, without its own frame.
      code={<div className="*:mt-0 *:rounded-none *:border-0 *:not-first:border-t">{nodes.filter((node) => !isDemo(node))}</div>}
    >
      {demo ?? <div className="flex min-h-40 w-full items-center justify-center [&>*]:[zoom:1.7]">{PREVIEWS[`${drawingOf(platform)}/${slug}`]}</div>}
    </PreviewFrame>
  );
}
