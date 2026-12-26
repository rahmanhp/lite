import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  search: "Search members",
  role: "Role",
  roles: { all: "All roles", owner: "Owner", designer: "Designer", developer: "Developer" },
  invite: "Invite member",
  statuses: { active: "Active", invited: "Invited" },
  more: (name: string) => `More actions for ${name}`,
  people: [
    { initials: "RH", name: "Rahman Haryanto", role: "owner", status: "active" },
    { initials: "AP", name: "Ana Putri", role: "designer", status: "active" },
    { initials: "DK", name: "Dina Kusuma", role: "developer", status: "invited" },
  ],
} as const;

/** A searchable, filterable list of people with role, status and row actions. */
export function TeamMembers() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const people = content.people.filter(
    (person) => (role === "all" || person.role === role) && person.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Box w="100%" gap={4}>
      <Box row wrap align="center" gap={3}>
        <SearchInput
          style={{ width: "100%" }}
          aria-label={content.search}
          placeholder={content.search}
          value={query}
          onValueChange={setQuery}
        />
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger flex aria-label={content.role}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(content.roles).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button>{content.invite}</Button>
      </Box>
      <Box divide radius="card" border bg="bg">
        {people.map((person) => (
          <Box key={person.name} row align="center" gap={3} py={3} pl={4} pr={2}>
            <Avatar aria-hidden>
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
            <Box flex>
              <Text truncate variant="small" weight="medium">
                {person.name}
              </Text>
              <Text variant="caption" color="fgMuted">
                {content.roles[person.role]}
              </Text>
            </Box>
            <Badge variant={person.status === "active" ? "success" : "warning"} self="center">
              {content.statuses[person.status]}
            </Badge>
            <IconButton variant="ghost" size="sm" aria-label={content.more(person.name)}>
              <DotsThreeHorizontalStrokeIcon />
            </IconButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
