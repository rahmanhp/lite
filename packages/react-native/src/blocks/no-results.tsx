import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Pressable } from "@/components/ui/pressable";
import { SearchInput } from "@/components/ui/search-input";
import { Text } from "@/components/ui/text";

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
    <Box w="100%" maxW={560} gap={4}>
      <SearchInput aria-label={content.search} value={query} onValueChange={(value) => setQuery(value)} />
      {filters.length > 0 && (
        <Box row wrap gap={2}>
          {filters.map((filter) => (
            <Box key={filter} shrink>
              <Pressable
                row
                h={32}
                align="center"
                gap={1.5}
                radius="full"
                border
                bg="bg"
                px={3}
                aria-label={content.remove(filter)}
                onPress={() => setFilters(filters.filter((other) => other !== filter))}
              >
                <Text variant="caption">{filter}</Text>
                <Icon as={CancelStrokeIcon} size={12} color="fgMuted" />
              </Pressable>
            </Box>
          ))}
        </Box>
      )}
      <EmptyState>
        <EmptyStateIcon>
          <MagnifyingStrokeIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>{content.title(query)}</EmptyStateTitle>
        <EmptyStateDescription>{content.text}</EmptyStateDescription>
        {filters.length > 0 && (
          <Button variant="secondary" onPress={() => setFilters([])}>
            {content.clear}
          </Button>
        )}
      </EmptyState>
      <Box gap={1}>
        <Box px={3}>
          <Text variant="caption" weight="medium" color="fgMuted">
            {content.close}
          </Text>
        </Box>
        <Box>
          {content.matches.map((match) => (
            <Box key={match}>
              <Pressable radius="md" px={3} py={2}>
                <Text variant="small" weight="medium" color="link">
                  {match}
                </Text>
              </Pressable>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
