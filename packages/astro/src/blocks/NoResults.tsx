/** @jsxImportSource preact */
import { cancelStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state/preact";
import { Input } from "@/components/ui/input/preact";
import { createIcon } from "@/lib/icon";

const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  search: "Search projects",
  query: "websit redesing",
  filters: ["Status: Done", "Owner: Ana"],
  remove: (filter: string) => `Remove filter ${filter}`,
  title: (query: string) => `No results for “${query}”`,
  text: "Check the spelling, or remove a filter to see more.",
  clear: "Clear filters",
  close: "Did you mean",
  matches: ["Website redesign", "Website copy", "Redesign notes"],
} as const;
/** What a search shows when nothing matches: the words, the filters in the way, and close matches to go on with. */
export function NoResults() {
  const [query, setQuery] = useState<string>(content.query);
  const [filters, setFilters] = useState<string[]>([...content.filters]);
  return (
    <div className="flex w-full max-w-140 flex-col gap-4">
      <div className="relative">
        <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
        <Input type="search" aria-label={content.search} value={query} onChange={(event) => setQuery(event.currentTarget.value)} className="pl-9" />
      </div>
      {filters.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <li key={filter}>
              <button
                type="button"
                aria-label={content.remove(filter)}
                onClick={() => setFilters(filters.filter((other) => other !== filter))}
                className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-caption transition-colors hover:bg-muted"
              >
                {filter}
                <CancelStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <EmptyState className="w-full">
        <EmptyStateIcon>
          <MagnifyingStrokeIcon />
        </EmptyStateIcon>
        <EmptyStateTitle className="wrap-anywhere">{content.title(query)}</EmptyStateTitle>
        <EmptyStateDescription>{content.text}</EmptyStateDescription>
        {filters.length > 0 && (
          <Button variant="secondary" onClick={() => setFilters([])}>
            {content.clear}
          </Button>
        )}
      </EmptyState>
      <section aria-labelledby="no-results-close" className="flex flex-col gap-1">
        <h3 id="no-results-close" className="px-3 text-caption font-medium text-fg-muted">
          {content.close}
        </h3>
        <ul>
          {content.matches.map((match) => (
            <li key={match}>
              <a href="#" className="block rounded-md px-3 py-2 text-small font-medium text-link transition-colors hover:bg-muted">
                {match}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
