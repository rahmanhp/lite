"use client";

import { DotsThreeHorizontalStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
          <Input type="search" aria-label={content.search} placeholder={content.search} className="pl-9" />
        </div>
        <Select defaultValue="all">
          <SelectTrigger aria-label={content.role} className="w-40">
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
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.columns.name}</TableHead>
            <TableHead>{content.columns.role}</TableHead>
            <TableHead>{content.columns.status}</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">{content.columns.actions}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {content.people.map((person) => (
            <TableRow key={person.name}>
              <TableCell>
                <span className="flex items-center gap-3 font-medium">
                  <Avatar size={32}>
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                  {person.name}
                </span>
              </TableCell>
              <TableCell className="text-fg-muted">{content.roles[person.role]}</TableCell>
              <TableCell>
                <Badge variant={person.status === "active" ? "success" : "warning"}>{content.statuses[person.status]}</Badge>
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
    </div>
  );
}
