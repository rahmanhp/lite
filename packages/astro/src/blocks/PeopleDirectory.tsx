/** @jsxImportSource preact */
import { envelopeStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { SearchInput } from "@/components/ui/search-input/preact";
import { createIcon } from "@/lib/icon";

const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);
const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);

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
const options = (key: "team" | "city") => [...new Set(content.people.map((person) => person[key]))].sort().map((value) => ({ value, label: value }));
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
    <div className="w-full max-w-240 @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <SearchInput
          aria-label={content.search}
          placeholder={content.placeholder}
          className="w-full @min-[30rem]:w-72"
          value={query}
          onValueChange={setQuery}
        />
      </div>
      <FilterChips aria-label={content.filter} className="mt-4" onClear={filtered ? clear : undefined}>
        <FilterChipMenu label={content.team} options={options("team")} value={team} onValueChange={setTeam} />
        <FilterChipMenu label={content.city} options={options("city")} value={city} onValueChange={setCity} />
        <FilterChip pressed={today} onPressedChange={setToday}>
          {content.today}
        </FilterChip>
      </FilterChips>
      <p role="status" className="mt-4 text-caption text-fg-muted">
        {content.count(shown.length)}
      </p>
      {shown.length > 0 ? (
        <ul className="mt-2 grid gap-3 @min-[34rem]:grid-cols-2 @lg:grid-cols-3">
          {shown.map((person) => (
            <li key={person.name} className="flex items-center gap-3 rounded-lg border border-line bg-bg p-4">
              <span className="relative">
                <Avatar>
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
                {person.here && (
                  <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-bg bg-success">
                    <span className="sr-only">{content.office}</span>
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-small font-semibold">{person.name}</p>
                <p className="truncate text-caption text-fg-muted">{person.role}</p>
                <p className="truncate text-caption text-fg-muted">
                  {person.team} · {person.city}
                </p>
              </div>
              <IconButton size="sm" aria-label={content.mail(person.name)}>
                <EnvelopeStrokeIcon />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 flex flex-col items-center gap-1 rounded-lg border border-line bg-bg px-6 py-10 text-center">
          <MagnifyingStrokeIcon aria-hidden="true" className="mb-2 size-6 text-fg-muted" />
          <p className="text-small font-semibold">{content.none}</p>
          <p className="text-small text-fg-muted">{content.noneText}</p>
          <Button
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => {
              setQuery("");
              clear();
            }}
          >
            {content.clear}
          </Button>
        </div>
      )}
    </div>
  );
}
