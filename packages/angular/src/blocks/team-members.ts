import { Component } from "@angular/core";
import { dotsThreeHorizontalStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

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

@Component({
  selector: "app-team-members",
  imports: [
    Avatar,
    AvatarFallback,
    Badge,
    Button,
    Icon,
    IconButton,
    Input,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative min-w-48 flex-1">
          <svg
            [liteIcon]="magnifyingStrokeIcon"
            class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
          ></svg>
          <input liteInput type="search" [aria-label]="content.search" [attr.placeholder]="content.search" class="pl-9" />
        </div>
        <ng-container liteSelect value="all">
          <button liteSelectTrigger [aria-label]="content.role" class="w-40">
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (item of Object.entries(content.roles); track item[0]) {
              @let value = item[0]; @let label = item[1];
              <div liteSelectItem [value]="value">{{ label }}</div>
            }
          </div>
        </ng-container>
        <button liteButton>{{ content.invite }}</button>
      </div>
      <div liteTable>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ content.columns.name }}</th>
            <th liteTableHead>{{ content.columns.role }}</th>
            <th liteTableHead>{{ content.columns.status }}</th>
            <th liteTableHead class="w-12">
              <span class="sr-only">{{ content.columns.actions }}</span>
            </th>
          </tr>
        </thead>
        <tbody liteTableBody>
          @for (person of content.people; track person.name) {
            <tr liteTableRow>
              <td liteTableCell>
                <span class="flex items-center gap-3 font-medium">
                  <span liteAvatar [size]="32">
                    <span liteAvatarFallback>{{ person.initials }}</span> </span
                  >&ngsp;{{ person.name }}</span
                >
              </td>
              <td liteTableCell class="text-fg-muted">{{ content.roles[person.role] }}</td>
              <td liteTableCell>
                <span liteBadge [variant]="person.status === 'active' ? 'success' : 'warning'">{{ content.statuses[person.status] }}</span>
              </td>
              <td liteTableCell>
                <button liteIconButton variant="ghost" size="sm" [aria-label]="content.more(person.name)">
                  <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
                </button>
              </td>
            </tr>
          }
        </tbody>
      </div>
    </div>
  `,
})
export class TeamMembers {
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}
