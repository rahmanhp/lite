import { EnvelopeStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";
import { SearchInput } from "@/components/ui/search-input";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "People",
  search: "Search people",
  placeholder: "Name, role or city",
  filter: "Filter people",
  team: "Team",
  city: "City",
  today: "In the office today",
  count: (count: number) => (count === 1 ? "1 person" : `${count} people`),
  office: "In the office",
  mail: (name: string) => `Write to ${name}`,
  none: "No one matches",
  noneText: "Check the spelling, or remove a filter.",
  clear: "Clear all",
  people: [
    { name: "Ana Putri", role: "Product designer", team: "Design", city: "Jakarta", here: true },
    { name: "Bima Surya", role: "Head of finance", team: "Finance", city: "Jakarta", here: false },
    { name: "Citra Lestari", role: "Engineer", team: "Engineering", city: "Bandung", here: true },
    { name: "Dina Kusuma", role: "Support lead", team: "Support", city: "Surabaya", here: true },
    { name: "Eko Wijaya", role: "Engineer", team: "Engineering", city: "Jakarta", here: true },
    { name: "Nadia Rahma", role: "Illustrator", team: "Design", city: "Bandung", here: false },
  ],
};
const options = (key: "team" | "city") =>
  [...new Set(content.people.map((person) => person[key]))].sort().map((value) => ({ value, label: value }));
const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

/** Everyone in the company: search by name, role or city, and narrow it down by team or by who is in today. */
export function PeopleDirectory() {
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState<string[]>([]);
  const [city, setCity] = useState<string[]>([]);
  const [today, setToday] = useState(false);
  const words = query.trim().toLowerCase();
  const shown = content.people.filter(
    (person) =>
      `${person.name} ${person.role} ${person.city}`.toLowerCase().includes(words) &&
      (team.length === 0 || team.includes(person.team)) &&
      (city.length === 0 || city.includes(person.city)) &&
      (!today || person.here),
  );
  const filtered = team.length > 0 || city.length > 0 || today;
  const clear = () => {
    setTeam([]);
    setCity([]);
    setToday(false);
  };
  return (
    <Box w="100%" maxW={960}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <SearchInput
          aria-label={content.search}
          placeholder={content.placeholder}
          value={query}
          onValueChange={setQuery}
          style={{ flex: 1 }}
        />
      </Box>
      <FilterChips mt={4} aria-label={content.filter} onClear={filtered ? clear : undefined}>
        <FilterChipMenu label={content.team} options={options("team")} value={team} onValueChange={setTeam} />
        <FilterChipMenu label={content.city} options={options("city")} value={city} onValueChange={setCity} />
        <FilterChip pressed={today} onPressedChange={setToday}>
          {content.today}
        </FilterChip>
      </FilterChips>
      <Text variant="caption" color="fgMuted" aria-live="polite" style={{ marginTop: 16 }}>
        {content.count(shown.length)}
      </Text>
      {shown.length > 0 ? (
        <Box mt={2} gap={3}>
          {shown.map((person) => (
            <Box key={person.name} row align="center" gap={3} radius="card" border bg="bg" p={4}>
              <Box shrink>
                <Avatar>
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
                {person.here && (
                  <Box
                    size={12}
                    radius="full"
                    border="bg"
                    bg="success"
                    style={{ position: "absolute", right: -2, bottom: -2 }} /* TODO(port): border-2 */
                  ></Box>
                )}
              </Box>
              <Box flex>
                <Text truncate variant="small" weight="semibold">
                  {person.name}
                </Text>
                <Text truncate variant="caption" color="fgMuted">
                  {person.role}
                </Text>
                <Text truncate variant="caption" color="fgMuted">
                  {person.team} · {person.city}
                </Text>
              </Box>
              <IconButton size="sm" aria-label={content.mail(person.name)}>
                <EnvelopeStrokeIcon />
              </IconButton>
            </Box>
          ))}
        </Box>
      ) : (
        <Box mt={2} align="center" gap={1} radius="card" border bg="bg" px={6} py={10}>
          <Icon as={MagnifyingStrokeIcon} size={24} color="fgMuted" />
          <Text align="center" variant="small" weight="semibold">
            {content.none}
          </Text>
          <Text align="center" variant="small" color="fgMuted">
            {content.noneText}
          </Text>
          <Button
            mt={3}
            size="sm"
            variant="secondary"
            onPress={() => {
              setQuery("");
              clear();
            }}
          >
            {content.clear}
          </Button>
        </Box>
      )}
    </Box>
  );
}
