/** @jsxImportSource preact */
import { fileTextStrokeIcon, folderStrokeIcon, personStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips/preact";
import { SearchInput } from "@/components/ui/search-input/preact";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";

const FolderStrokeIcon = createIcon(folderStrokeIcon);
const FileTextStrokeIcon = createIcon(fileTextStrokeIcon);
const PersonStrokeIcon = createIcon(personStrokeIcon);

type Kind = "project" | "file" | "person";
/** Example content: replace it with your own. */
const content = {
  title: "Search",
  field: "Search everything",
  placeholder: "Projects, files and people",
  start: "launch",
  filter: "Kind of result",
  kinds: { project: "Projects", file: "Files", person: "People" } as Record<Kind, string>,
  count: (count: number, query: string) => (count === 1 ? `1 result for “${query}”` : `${count} results for “${query}”`),
  recent: "Searched before",
  before: ["price list", "brand", "Dina"],
  none: (query: string) => `Nothing found for “${query}”`,
  noneText: "Check the spelling, or try one of these.",
  results: [
    { kind: "project", title: "Launch week", path: "Marketing", text: "Everything for the launch on Tuesday 5 January." },
    { kind: "file", title: "Launch plan", path: "Marketing / Launch week", text: "One idea for each day: a teaser, the launch and a customer story." },
    { kind: "file", title: "Price list 2027", path: "Finance", text: "The prices that start on the day of the launch." },
    { kind: "file", title: "Brand guide", path: "Design", text: "Colors, type and how to use the logo." },
    { kind: "person", title: "Dina Kusuma", path: "Support", text: "Answers questions about the launch." },
    { kind: "person", title: "Ana Putri", path: "Design", text: "Looks after the brand." },
  ] as { kind: Kind; title: string; path: string; text: string }[],
};
const ICONS: Record<Kind, Content> = { project: <FolderStrokeIcon />, file: <FileTextStrokeIcon />, person: <PersonStrokeIcon /> };
/** The text with the found words marked. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-xs bg-primary-subtle text-link">{text.slice(at, at + query.length)}</mark>
      <Marked text={text.slice(at + query.length)} query={query} />
    </>
  );
}
/** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */
export function SearchPage() {
  const [query, setQuery] = useState(content.start);
  const [kind, setKind] = useState<Kind | null>(null);
  const word = query.trim();
  const found = content.results.filter((result) => `${result.title} ${result.path} ${result.text}`.toLowerCase().includes(word.toLowerCase()));
  const shown = kind ? found.filter((result) => result.kind === kind) : found;
  const before = (
    <div className="flex flex-wrap gap-2">
      {content.before.map((text) => (
        <Button key={text} size="sm" variant="secondary" onClick={() => setQuery(text)}>
          {text}
        </Button>
      ))}
    </div>
  );
  return (
    <div className="flex w-full max-w-180 flex-col gap-4">
      <h2 className="text-h4 font-semibold">{content.title}</h2>
      <SearchInput
        aria-label={content.field}
        placeholder={content.placeholder}
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          setKind(null);
        }}
      />
      {word === "" ? (
        <section aria-labelledby="search-page-recent" className="flex flex-col gap-2">
          <h3 id="search-page-recent" className="text-caption font-medium text-fg-muted">
            {content.recent}
          </h3>
          {before}
        </section>
      ) : found.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
          <p role="status" className="text-small font-semibold">
            {content.none(word)}
          </p>
          <p className="mb-3 text-small text-fg-muted">{content.noneText}</p>
          {before}
        </div>
      ) : (
        <>
          <FilterChips aria-label={content.filter}>
            {(Object.keys(content.kinds) as Kind[]).map((value) => {
              const count = found.filter((result) => result.kind === value).length;
              return (
                <FilterChip
                  key={value}
                  icon={ICONS[value]}
                  count={count}
                  disabled={count === 0}
                  pressed={kind === value}
                  onPressedChange={(on) => setKind(on ? value : null)}
                >
                  {content.kinds[value]}
                </FilterChip>
              );
            })}
          </FilterChips>
          <p role="status" className="text-caption text-fg-muted">
            {content.count(shown.length, word)}
          </p>
          <ul className="divide-y divide-line rounded-lg border border-line bg-bg">
            {shown.map((result) => (
              <li key={result.title}>
                <a href="#" className="flex gap-3 p-4 transition-colors hover:bg-surface focus-visible:-outline-offset-2">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-4">
                    {ICONS[result.kind]}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-small font-semibold">
                      <Marked text={result.title} query={word} />
                    </span>
                    <span className="text-caption text-fg-muted">{result.path}</span>
                    <span className="mt-1 text-small text-fg-muted">
                      <Marked text={result.text} query={word} />
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
