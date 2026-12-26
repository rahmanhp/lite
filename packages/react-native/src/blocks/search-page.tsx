import { FileTextStrokeIcon, FolderStrokeIcon, PersonStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { SearchInput } from "@/components/ui/search-input";
import { Text } from "@/components/ui/text";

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
    {
      kind: "file",
      title: "Launch plan",
      path: "Marketing / Launch week",
      text: "One idea for each day: a teaser, the launch and a customer story.",
    },
    { kind: "file", title: "Price list 2027", path: "Finance", text: "The prices that start on the day of the launch." },
    { kind: "file", title: "Brand guide", path: "Design", text: "Colors, type and how to use the logo." },
    { kind: "person", title: "Dina Kusuma", path: "Support", text: "Answers questions about the launch." },
    { kind: "person", title: "Ana Putri", path: "Design", text: "Looks after the brand." },
  ] as { kind: Kind; title: string; path: string; text: string }[],
};
const ICONS: Record<Kind, ReactNode> = {
  project: <Icon as={FolderStrokeIcon} size={20} />,
  file: <Icon as={FileTextStrokeIcon} size={20} />,
  person: <Icon as={PersonStrokeIcon} size={20} />,
};

/** The text with the found words marked. */
function Marked({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Text color="link" weight="semibold">
        {text.slice(at, at + query.length)}
      </Text>
      <Marked text={text.slice(at + query.length)} query={query} />
    </>
  );
}

/** A page for all results: they change while people type, the found word is marked, and chips say how many of each kind. */
export function SearchPage() {
  const [query, setQuery] = useState(content.start);
  const [kind, setKind] = useState<Kind | null>(null);
  const word = query.trim();
  const found = content.results.filter((result) =>
    `${result.title} ${result.path} ${result.text}`.toLowerCase().includes(word.toLowerCase()),
  );
  const shown = kind ? found.filter((result) => result.kind === kind) : found;
  const before = (
    <Box row wrap gap={2}>
      {content.before.map((text) => (
        <Button key={text} size="sm" variant="secondary" onPress={() => setQuery(text)}>
          {text}
        </Button>
      ))}
    </Box>
  );
  return (
    <Box w="100%" maxW={720} gap={4}>
      <Text variant="h4">{content.title}</Text>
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
        <Box gap={2}>
          <Text variant="caption" weight="medium" color="fgMuted" role="heading">
            {content.recent}
          </Text>
          {before}
        </Box>
      ) : found.length === 0 ? (
        <Box align="center" gap={1} radius="card" border bg="bg" px={6} py={10}>
          <Text align="center" variant="small" weight="semibold" aria-live="polite">
            {content.none(word)}
          </Text>
          <Text align="center" variant="small" color="fgMuted" style={{ marginBottom: 12 }}>
            {content.noneText}
          </Text>
          {before}
        </Box>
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
          <Text variant="caption" color="fgMuted" aria-live="polite">
            {content.count(shown.length, word)}
          </Text>
          <Box divide radius="card" border bg="bg">
            {shown.map((result) => (
              <Box key={result.title}>
                <Pressable row gap={3} p={4}>
                  <Box row size={36} align="center" justify="center" radius="md" bg="muted" aria-hidden>
                    {ICONS[result.kind]}
                  </Box>
                  <Box shrink>
                    <Text variant="small" weight="medium">
                      <Marked text={result.title} query={word} />
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {result.path}
                    </Text>
                    <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
                      <Marked text={result.text} query={word} />
                    </Text>
                  </Box>
                </Pressable>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
