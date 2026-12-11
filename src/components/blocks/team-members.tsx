"use client";

import { DotsThreeHorizontalIcon, MagnifyingIcon } from "lite-icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { blocks } from "@/content/blocks";

const t = blocks.members;

/** A searchable, filterable list of people with role, status and row actions. */
export function TeamMembers() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <MagnifyingIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
          <Input type="search" aria-label={t.search} placeholder={t.search} className="pl-9" />
        </div>
        <Select defaultValue="all">
          <SelectTrigger aria-label={t.role} className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(t.roles).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button>{t.invite}</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t.columns.name}</TableHead>
            <TableHead>{t.columns.role}</TableHead>
            <TableHead>{t.columns.status}</TableHead>
            <TableHead className="w-12">
              <span className="sr-only">{t.columns.actions}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {t.people.map((person) => (
            <TableRow key={person.name}>
              <TableCell>
                <span className="flex items-center gap-3 font-medium">
                  <Avatar size={32}>
                    <AvatarFallback>{person.initials}</AvatarFallback>
                  </Avatar>
                  {person.name}
                </span>
              </TableCell>
              <TableCell className="text-fg-muted">{t.roles[person.role]}</TableCell>
              <TableCell>
                <Badge variant={person.status === "active" ? "success" : "warning"}>{t.statuses[person.status]}</Badge>
              </TableCell>
              <TableCell>
                <IconButton variant="ghost" size="sm" aria-label={t.more(person.name)}>
                  <DotsThreeHorizontalIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
