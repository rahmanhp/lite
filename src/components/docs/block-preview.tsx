import { readFile } from "node:fs/promises";
import path from "node:path";
import { BLOCKS, type BlockId } from "@/components/blocks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { blocks } from "@/content/blocks";
import { highlight } from "@/lib/highlight";
import { frameworksWith } from "@/lib/registry";
import { BlockCode, BlockCopyButton } from "./block-code";

type BlockPreviewProps = {
  id: BlockId;
  /** A fixed canvas width in px (the Adaptive page shows one block at 375, 768 and 1280); the canvas scrolls sideways. */
  width?: number;
  /** Props for the block, such as `{ view: "detail" }`. */
  props?: Record<string, unknown>;
};

/**
 * One block on its docs page (Figma `BlockPreview`): a header with title and subtitle, Preview and Code tabs, and the
 * block on a surface canvas. The Code tab shows the block's own file in the picked framework.
 */
export async function BlockPreview({ id, width, props }: BlockPreviewProps) {
  const Block = BLOCKS[id] as React.ComponentType<Record<string, unknown>>;
  const [title, subtitle] = blocks.headers[id];
  const source = await readFile(path.join(process.cwd(), "src/components/blocks", `${id}.tsx`), "utf8");
  const code = source.replace(/\n$/, "");
  const frameworks = frameworksWith(`block-${id}`);
  const t = blocks.frame;
  return (
    <section aria-label={title} className="mt-6 overflow-hidden rounded-lg border border-line">
      <Tabs defaultValue="preview">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <h3 className="text-small font-semibold text-fg">{title}</h3>
            <p className="text-caption text-fg-muted">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <TabsList variant="pill" aria-label={t.views}>
              <TabsTrigger value="preview">{t.preview}</TabsTrigger>
              <TabsTrigger value="code">{t.code}</TabsTrigger>
            </TabsList>
            <BlockCopyButton id={id} frameworks={frameworks} code={code} label={t.copyBlock(title)} copiedLabel={t.copied} />
          </div>
        </header>
        <TabsContent value="preview" className="pt-0">
          <div
            role="group"
            aria-label={t.canvas(title)}
            tabIndex={width ? 0 : undefined}
            className="relative overflow-x-auto bg-surface @container focus-visible:-outline-offset-2"
          >
            <div
              className={width ? "mx-auto box-content border-x border-line bg-bg" : "flex min-h-60 items-center justify-center p-4 *:min-w-0 sm:p-10"}
              style={width ? { width } : undefined}
            >
              <Block {...props} />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="code" className="pt-0">
          <BlockCode id={id} frameworks={frameworks} labels={{ frameworks: t.frameworks, loading: t.loading, failed: t.failed }}>
            {await highlight(code, "tsx")}
          </BlockCode>
        </TabsContent>
      </Tabs>
    </section>
  );
}
