import { DotsThreeHorizontalStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  search: "Search members",
  role: "Role",
  roles: { all: "All roles", owner: "Owner", designer: "Designer", developer: "Developer" },
  invite: "Invite member",
  columns: { name: "Name", role: "Role", status: "Status", actions: "Actions" },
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
  return (
    <Box w="100%" gap={4}>
      <Box row wrap align="center" gap={3}>
        <SearchInput style={{ flex: 1, minWidth: 192 }} aria-label={content.search} placeholder={content.search} />
        <Select defaultValue="all">
          <SelectTrigger w={160} aria-label={content.role}>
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.columns.name}</TableHead>
            <TableHead>{content.columns.role}</TableHead>
            <TableHead>{content.columns.status}</TableHead>
            <TableHead w={48} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {content.people.map((person) => (
            <TableRow key={person.name}>
              <TableCell>
                <Box row align="center" gap={3} shrink>
                  <Avatar size={32}>
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                  <Text variant="small" weight="medium">
                    {person.name}
                  </Text>
                </Box>
              </TableCell>
              <TableCell>
                <Text color="fgMuted" variant="small">
                  {content.roles[person.role]}
                </Text>
              </TableCell>
              <TableCell>
                <Badge variant={person.status === "active" ? "success" : "warning"} self="center">
                  {content.statuses[person.status]}
                </Badge>
              </TableCell>
              <TableCell>
                <IconButton variant="ghost" size="sm" aria-label={content.more(person.name)}>
                  <DotsThreeHorizontalStrokeIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
