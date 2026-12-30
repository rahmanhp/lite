import { readFile } from "node:fs/promises";
import path from "node:path";
import NextLink from "next/link";
import type { BlockId } from "@/components/blocks";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import { hasNewLayout } from "@/lib/docs";
import { type DocEntry, inCategory } from "@/lib/docs-nav";
import { highlight } from "@/lib/highlight";
import { nativeBlockFiles } from "@/lib/native-blocks";
import { BlockPreview } from "./block-preview";
import { CategoryBody, EntryTiles, NativePreview, type PageTags } from "./catalog";
import { DocInstallCommand } from "./code";
import { NativeProps } from "./native-props";
import { ButtonPreview } from "./samples/button";
import { WebBlockBody } from "./samples/block";
import { PromptSection } from "./sections";
import { RemoteCode } from "./remote-code";

const t = copy.docs.generated;

type BodyProps = { entry: DocEntry; tags: PageTags };

/**
 * The page of an entry without an MDX file, made from the code of the component or block. `getHeadings` in
 * `src/lib/docs.ts` lists the same headings for "On this page".
 */
export function GeneratedBody(props: BodyProps) {
  const { kind } = props.entry;
  if (kind === "component") return <NativeComponentBody {...props} />;
  if (kind === "block" && hasNewLayout(props.entry)) return <WebBlockBody {...props} />;
  if (kind === "block") return <BlockBody {...props} />;
  return <CategoryBody {...props} />;
}

/** A React Native component: a drawing, how to install it, the example of the package and its props. */
async function NativeComponentBody({ entry, tags }: BodyProps) {
  const { h2: H2, p: P } = tags;
  const code = (await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "packages/react-native/examples", `${entry.slug}.tsx`), "utf8")).trimEnd();
  const c = copy.docs.code;
  const example = (
    <CodeBlock code={code} title={c.languages.tsx} copyLabel={c.copy} copiedLabel={c.copied} className="mt-5">
      {await highlight(code, "tsx")}
    </CodeBlock>
  );
  const preview = hasNewLayout(entry);
  return (
    <>
      {preview ? (
        <ButtonPreview platform="react-native">{example}</ButtonPreview>
      ) : (
        <NativePreview of={`web/${entry.slug}`} label={t.drawing(entry.label)} />
      )}
      <H2>{t.install}</H2>
      <P className="mt-2">{t.installComponent}</P>
      <DocInstallCommand command={`npx @liteds/cli add ${entry.slug}`} className="mt-5" />
      <SetUpNote />
      {!preview && (
        <>
          <H2>{t.example}</H2>
          {example}
        </>
      )}
      {preview && <PromptSection entry={entry} h2={H2} />}
      <H2>{t.props}</H2>
      <NativeProps of={entry.slug} tags={tags} />
    </>
  );
}

/** A block: the real one on the web, its code everywhere else, then the others in its category. */
function BlockBody({ entry, tags: { h2: H2, p: P } }: BodyProps) {
  const platform = entry.platform!;
  const more = inCategory(entry).filter((one) => one !== entry);
  const web = platform === "web";
  const native = platform !== "web" && platform !== "react-native";
  const files = native ? nativeBlockFiles(platform, entry.slug).map((file) => file.name) : [`${entry.slug}.tsx`];
  return (
    <>
      {web && (
        <>
          <H2>{t.preview}</H2>
          <BlockPreview id={entry.slug as BlockId} />
        </>
      )}
      {!native && (
        <>
          <H2>{t.install}</H2>
          <P className="mt-2">{t.installBlock}</P>
          <DocInstallCommand command={`npx @liteds/cli add block-${entry.slug}`} className="mt-5" />
          {!web && <SetUpNote />}
        </>
      )}
      {!web && (
        <>
          <H2>{t.code}</H2>
          <P className="mt-2">{t.nativeCode[platform]}</P>
          <RemoteCode path={`/code/${platform}/${entry.slug}.json`} title={files.join(" + ")} />
        </>
      )}
      {more.length > 0 && (
        <>
          <H2>{t.more(entry.parents.at(-1)!.label)}</H2>
          <EntryTiles entries={more} className="mt-5" />
        </>
      )}
    </>
  );
}

function SetUpNote() {
  return (
    <p className="mt-3 text-small text-fg-muted">
      <NextLink href="/setup/react-native" className="rounded-sm text-link underline decoration-link/40 underline-offset-4 hover:decoration-current">
        {t.setUp}
      </NextLink>
    </p>
  );
}
