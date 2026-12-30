import { readFile } from "node:fs/promises";
import path from "node:path";
import NextLink from "next/link";
import { CodeBlock } from "@/components/ui/code-block";
import { en as copy } from "@/content/en";
import type { DocEntry } from "@/lib/docs-nav";
import { highlight } from "@/lib/highlight";
import { CategoryBody, type PageTags } from "./catalog";
import { DocInstallCommand } from "./code";
import { LivePreview } from "./live-preview";
import { NativeProps } from "./native-props";
import { ButtonPreview } from "./samples/button";
import { BlockBody } from "./samples/block";
import { MoreInCategory, PromptSection, WhenToUse } from "./sections";

const t = copy.docs.generated;

type BodyProps = { entry: DocEntry; tags: PageTags };

/**
 * The page of an entry without an MDX file, made from the code of the component or block. `getHeadings` in
 * `src/lib/docs.ts` lists the same headings for "On this page".
 */
export function GeneratedBody(props: BodyProps) {
  const { kind } = props.entry;
  if (kind === "component") return <NativeComponentBody {...props} />;
  if (kind === "block") return <BlockBody {...props} />;
  return <CategoryBody {...props} />;
}

/** A React Native component: a picture with the example of the package, how to install it and its props. */
async function NativeComponentBody({ entry, tags }: BodyProps) {
  const { h2: H2, p: P } = tags;
  const code = (await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "packages/react-native/examples", `${entry.slug}.tsx`), "utf8")).trimEnd();
  const c = copy.docs.code;
  const example = (
    <CodeBlock code={code} title={c.languages.tsx} copyLabel={c.copy} copiedLabel={c.copied} className="mt-5">
      {await highlight(code, "tsx")}
    </CodeBlock>
  );
  return (
    <>
      {entry.slug === "button" ? <ButtonPreview platform="react-native">{example}</ButtonPreview> : <LivePreview entry={entry}>{example}</LivePreview>}
      <H2>{t.install}</H2>
      <P className="mt-2">{t.installComponent}</P>
      <DocInstallCommand command={`npx @liteds/cli add ${entry.slug}`} className="mt-5" />
      <SetUpNote />
      <WhenToUse entry={entry} h2={H2} />
      <PromptSection entry={entry} h2={H2} />
      <H2>{t.props}</H2>
      <NativeProps of={entry.slug} tags={tags} />
      <MoreInCategory entry={entry} title={copy.docs.use.more} tags={tags} />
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
