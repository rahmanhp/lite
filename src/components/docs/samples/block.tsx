import { BLOCKS, type BlockId } from "@/components/blocks";
import { blocks } from "@/content/blocks";
import { blockGood } from "@/content/block-pages";
import { en as copy } from "@/content/en";
import { blockHint, blockParts, DEVICES, pictureNote } from "@/content/previews";
import { importsOf, usedIn, webBlockCode } from "@/lib/block-code";
import { componentOn } from "@/lib/component-pages";
import { type DocEntry, getDoc } from "@/lib/docs-nav";
import { WEB_FRAMEWORKS } from "@/lib/frameworks";
import { highlight } from "@/lib/highlight";
import { nativeBlockFiles } from "@/lib/native-blocks";
import { BlockCode, BlockCopyButton } from "../block-code";
import { BlockThumb } from "../block-thumb";
import type { PageTags } from "../catalog";
import { type FramePart, PreviewFrame } from "../preview-frame";
import { RemoteCode } from "../remote-code";
import { Check, CheckList, InstallBox, MoreInCategory, PromptSection, UsedChips } from "../sections";

/** The first sentence of a description says what the component is. */
const firstSentence = (text: string) => /^.*?[.:?!](?=\s|$)/.exec(text)?.[0].replace(/:$/, ".") ?? text;

/** What each component in a block is, with its page on the same platform. */
function partsOf(entry: DocEntry, names: string[]): FramePart[] {
  const own = blockParts[entry.slug] ?? [];
  const auto = names.flatMap((name) => {
    const web = getDoc(`components/web/${name}`);
    return web && !own.some(({ page }) => page === name) ? [{ match: `[data-slot="${name}"]`, name: web.label, text: firstSentence(web.description), page: name }] : [];
  });
  return [...own, ...auto].map(({ page, ...part }) => {
    // On iOS an Input is a Text field.
    const to = componentOn(entry.platform, page!);
    return { ...part, name: to?.label ?? part.name, href: to?.href };
  });
}

/**
 * The page of a block (Figma `Block page`): the block itself, or a picture of it where it doesn't run in a browser, how to
 * install it, what it is made of and what to know about it.
 */
export async function BlockBody({ entry, tags }: { entry: DocEntry; tags: PageTags }) {
  const { h2: H2, p: P } = tags;
  const id = entry.slug as BlockId;
  const platform = entry.platform!;
  const web = platform === "web";
  const native = !web && platform !== "react-native";
  // A few native blocks are not on the web: they have the drawing of their tile.
  const Block = BLOCKS[id] as (typeof BLOCKS)[BlockId] | undefined;
  const code = webBlockCode(id) ?? "";
  const names = importsOf(code);
  const t = copy.docs.blockPage;
  const { frameworks, loading, failed, copied, canvas } = blocks.frame;
  const used = usedIn(entry);
  const file = native ? nativeBlockFiles(platform, id).map(({ name }) => name).join(" + ") : `${id}.tsx`;
  return (
    <>
      <PreviewFrame
        label={canvas(entry.label)}
        devices={DEVICES[platform]}
        parts={Block ? partsOf(entry, names) : []}
        hint={web ? blockHint.web : blockHint.picture}
        note={web ? undefined : pictureNote[Block ? "same" : "drawn"][platform]}
        picture={!web}
        platform={platform}
        code={
          web ? (
            <div className="relative">
              <BlockCode id={id} frameworks={WEB_FRAMEWORKS} labels={{ frameworks, loading, failed }}>
                {await highlight(code, "tsx")}
              </BlockCode>
              <div className="absolute top-0 right-0 flex h-10 items-center border-b border-line bg-surface px-3">
                <BlockCopyButton id={id} frameworks={WEB_FRAMEWORKS} code={code} label={copy.docs.frame.copyBlock(entry.label)} copiedLabel={copied} />
              </div>
            </div>
          ) : (
            <div className="*:mt-0 *:rounded-none *:border-0">
              <RemoteCode path={`/code/${platform}/${id}.json`} title={file} />
            </div>
          )
        }
      >
        {Block ? (
          <Block />
        ) : (
          <div className="flex min-h-40 w-full items-center justify-center *:[zoom:1.7]">
            <BlockThumb block={id} category={entry.category!} />
          </div>
        )}
      </PreviewFrame>
      {native ? (
        <>
          <H2>{copy.docs.install.title}</H2>
          <P className="mt-2">{t.native(copy.docs.blockPage.packages[platform])}</P>
        </>
      ) : (
        <InstallBox add={`block-${id}`} note={t.install} />
      )}
      {used.length > 0 && (
        <>
          <H2>{t.used}</H2>
          <P>{native ? t.usedNative : t.usedText}</P>
          <UsedChips pages={used} />
        </>
      )}
      <H2>{t.good}</H2>
      <CheckList>
        {blockGood[id].map((line) => (
          <Check key={line}>{line}</Check>
        ))}
      </CheckList>
      <PromptSection entry={entry} h2={H2} />
      <MoreInCategory entry={entry} title={t.more} tags={tags} />
    </>
  );
}
