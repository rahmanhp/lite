import { ArrowRightStrokeIcon, CheckCircleStrokeIcon, CheckStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import type { ComponentType, ReactNode } from "react";
import { Kbd } from "@/components/ui/kbd";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { componentOn, pageOf } from "@/lib/component-pages";
import { headingId } from "@/lib/docs";
import { type DocEntry, getDoc, inCategory } from "@/lib/docs-nav";
import { getPageActions } from "@/lib/page-actions";
import { EntryTiles, type PageTags } from "./catalog";
import { commandVariants } from "./code";
import { InstallTabs } from "./install-tabs";
import { PromptBox } from "./page-actions";

/** The sections that component and block pages share, in the order of the Figma `Component page`. */

/** The install command, with `note` under it in place of the package that has the component. Its heading is for "On this page" and screen readers: the box itself needs none. */
export async function InstallBox({ add, note }: { add: string; note?: string }) {
  const { title } = copy.docs.install;
  return (
    <section className="relative mt-4">
      <h2 id={headingId(title)} className="sr-only scroll-mt-24">
        {title}
      </h2>
      <InstallTabs variants={await commandVariants(`npx @liteds/cli add ${add}`)} note={note} />
    </section>
  );
}

/** What to paste into an AI agent, as a section of its own. */
export async function PromptSection({ entry, h2: H2 }: { entry: DocEntry; h2: ComponentType<{ children?: ReactNode }> }) {
  const t = copy.docs.prompt;
  return (
    <>
      <H2>{t.title}</H2>
      <p className="mt-2 text-body text-fg-muted">{entry.kind === "block" ? t.block : t.component(entry.label)}</p>
      <PromptBox {...await getPageActions(entry)} />
    </>
  );
}

/** "When to use" of a component page, from `src/content/component-pages.ts`. What to pick instead is left out where the platform doesn't have it. */
export function WhenToUse({ entry, h2: H2 }: { entry: DocEntry; h2: ComponentType<{ children?: ReactNode }> }) {
  const page = pageOf(entry);
  if (!page?.use) return null;
  const t = copy.docs.use;
  const instead = (page.not ?? []).flatMap(([when, slug]) => {
    const to = componentOn(entry.platform, slug);
    return to && to !== entry ? [{ when, to }] : [];
  });
  return (
    <>
      <H2>{t.title}</H2>
      <UseCards>
        <UseCard title={t.pick}>
          {page.use.map((text) => (
            <Check key={text}>{text}</Check>
          ))}
        </UseCard>
        {instead.length > 0 && (
          <UseCard title={t.other}>
            {instead.map(({ when, to }) => (
              <Instead key={when}>
                {when}. {t.instead}{" "}
                <NextLink href={to.href} prefetch={false} className="rounded-sm text-link underline decoration-link/40 underline-offset-4 hover:decoration-current">
                  {to.label}
                </NextLink>
                .
              </Instead>
            ))}
          </UseCard>
        )}
      </UseCards>
    </>
  );
}

/** How many other pages of the category a page shows; the category page has them all. */
export const MORE = 3;

/** The next pages of the category, so that every page leads to others. */
export function MoreInCategory({ entry, title, tags: { h2: H2, p: P } }: { entry: DocEntry; title: string; tags: PageTags }) {
  const all = inCategory(entry);
  const at = all.indexOf(entry);
  const next = [...all.slice(at + 1), ...all.slice(0, at)].slice(0, MORE);
  if (next.length === 0) return null;
  return (
    <>
      <H2>{title}</H2>
      <P className="mt-2">{copy.docs.blockPage.moreText(entry.parents.at(-1)!.label)}</P>
      <EntryTiles entries={next} className="mt-5" />
    </>
  );
}

/** "When to use": what the component is for beside what to pick instead (`UseCard` with `Check` or `Instead` lines). */
export function UseCards({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function UseCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-surface p-5">
      <h3 className="text-h6 text-fg">{title}</h3>
      <ul className="mt-3 flex flex-col gap-3 text-small text-fg-muted">{children}</ul>
    </section>
  );
}

export function CheckList({ children }: { children: ReactNode }) {
  return <ul className="mt-5 flex flex-col gap-3 text-body text-fg-muted">{children}</ul>;
}

function Line({ icon: Icon, tone, children }: { icon: typeof CheckStrokeIcon; tone: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Icon aria-hidden="true" className={cn("mt-[calc((1lh-1.125rem)/2)] size-4.5 shrink-0", tone)} />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

export const Check = ({ children }: { children: ReactNode }) => <Line icon={CheckCircleStrokeIcon} tone="text-success">{children}</Line>;
export const Tick = ({ children }: { children: ReactNode }) => <Line icon={CheckStrokeIcon} tone="text-fg-muted">{children}</Line>;
export const Instead = ({ children }: { children: ReactNode }) => <Line icon={ArrowRightStrokeIcon} tone="text-link">{children}</Line>;

type Rows = { variants: [name: string, use: string]; props: [name: string, type: string, fallback: string, text: string]; keys: [keys: string[], text: string] };
const CELLS = {
  variants: ["font-medium text-fg md:w-1/4", ""],
  props: ["font-mono text-fg md:whitespace-nowrap", "font-mono", "font-mono md:whitespace-nowrap", ""],
  keys: ["md:w-1/4", ""],
} as const;

/**
 * The tables of a component page: variants, props and keys. On a phone each row becomes a block, so nothing scrolls
 * sideways; the roles keep it a table for screen readers there too.
 */
export function StackTable<K extends keyof Rows>({ kind, rows }: { kind: K; rows: Rows[K][] }) {
  const t = copy.docs.tables;
  return (
    <div className="mt-5 overflow-hidden rounded-lg border border-line">
      <table role="table" className="block w-full border-collapse text-left text-small md:table">
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row">
            {t[kind].map((name) => (
              <th key={name} role="columnheader" scope="col" className="bg-surface px-4 py-3 text-caption font-medium whitespace-nowrap text-fg-muted">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {rows.map((row) => (
            <tr key={String(row[0])} role="row" className="flex flex-col gap-1 border-line px-4 py-3 not-first:border-t md:table-row md:border-t md:p-0">
              {row.map((cell, i) => (
                <td key={i} role="cell" className={cn("align-top wrap-anywhere text-fg-muted md:px-4 md:py-3", CELLS[kind][i])}>
                  {kind === "props" && i === 2 && <span className="font-sans md:hidden">{t.default} </span>}
                  {Array.isArray(cell) ? (
                    <span className="flex flex-wrap gap-1">
                      {cell.map((key) => (
                        <Kbd key={key}>{key}</Kbd>
                      ))}
                    </span>
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tiles of the pages that go with this one, by their keys (`components/web/toggle`). */
export function MorePages({ pages }: { pages: string[] }) {
  return <EntryTiles entries={pages.map((key) => getDoc(key)!)} className="mt-5" />;
}

/** The components of a block, as links. */
export function UsedChips({ pages }: { pages: string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {pages.map((key) => {
        const { href, label } = getDoc(key)!;
        return (
          <li key={key}>
            <NextLink
              href={href}
              prefetch={false}
              className="flex h-10 items-center gap-2.5 rounded-md border border-line px-3.5 text-small font-medium text-fg transition-colors hover:border-line-strong hover:bg-surface"
            >
              {label}
              <ArrowRightStrokeIcon aria-hidden="true" className="size-3.5 text-fg-muted" />
            </NextLink>
          </li>
        );
      })}
    </ul>
  );
}
