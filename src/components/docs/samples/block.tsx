import { readFile } from "node:fs/promises";
import path from "node:path";
import { BLOCKS, type BlockId } from "@/components/blocks";
import { blocks } from "@/content/blocks";
import { en as copy } from "@/content/en";
import { blockHint, blockPages, DEVICES } from "@/content/previews";
import { type DocEntry, getDoc, inCategory } from "@/lib/docs-nav";
import { WEB_FRAMEWORKS } from "@/lib/frameworks";
import { highlight } from "@/lib/highlight";
import { BlockCode, BlockCopyButton } from "../block-code";
import { EntryTiles, type PageTags } from "../catalog";
import { PreviewFrame } from "../preview-frame";
import { Check, CheckList, InstallBox, PromptSection, UsedChips } from "../sections";

/** How many other blocks of the category the page shows; the category page has them all. */
const MORE = 3;

/** The docs pages of the Lite components that a block imports. */
function componentsIn(code: string) {
  const names = [...code.matchAll(/from "@\/components\/ui\/([\w-]+)"/g)].map(([, name]) => `components/web/${name}`);
  return names.filter((key) => getDoc(key));
}

/** The page of a web block (Figma `Block page`): the block itself, what it is made of and what to know about it. */
export async function WebBlockBody({ entry, tags: { h2: H2, p: P } }: { entry: DocEntry; tags: PageTags }) {
  const id = entry.slug as BlockId;
  const Block = BLOCKS[id];
  const { parts, good } = blockPages[id];
  const code = (await readFile(path.join(process.cwd(), "src/components/blocks", `${id}.tsx`), "utf8")).trimEnd();
  const t = copy.docs.blockPage;
  const { frameworks, loading, failed, copied, canvas } = blocks.frame;
  return (
    <>
      <PreviewFrame
        label={canvas(entry.label)}
        devices={DEVICES.web}
        parts={parts.map(({ page, ...part }) => ({ ...part, href: page && getDoc(page)?.href }))}
        hint={blockHint}
        code={
          <div className="relative">
            <BlockCode id={id} frameworks={WEB_FRAMEWORKS} labels={{ frameworks, loading, failed }}>
              {await highlight(code, "tsx")}
            </BlockCode>
            <div className="absolute top-0 right-0 flex h-10 items-center border-b border-line bg-surface px-3">
              <BlockCopyButton id={id} frameworks={WEB_FRAMEWORKS} code={code} label={copy.docs.frame.copyBlock(entry.label)} copiedLabel={copied} />
            </div>
          </div>
        }
      >
        <Block />
      </PreviewFrame>
      <InstallBox add={`block-${id}`} note={t.install} />
      <H2>{t.used}</H2>
      <P>{t.usedText}</P>
      <UsedChips pages={componentsIn(code)} />
      <H2>{t.good}</H2>
      <CheckList>
        {good.map((line) => (
          <Check key={line}>{line}</Check>
        ))}
      </CheckList>
      <PromptSection entry={entry} h2={H2} />
      <H2>{t.more}</H2>
      <P>{t.moreText(entry.parents.at(-1)!.label)}</P>
      <EntryTiles entries={inCategory(entry).filter((one) => one !== entry).slice(0, MORE)} className="mt-5" />
    </>
  );
}
