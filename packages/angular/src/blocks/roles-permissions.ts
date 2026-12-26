import { Component, computed, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** Example content: replace it with your own. */
const content = {
  title: "Roles and permissions",
  lead: "What each role can do. Owners can always do everything.",
  permission: "Permission",
  roles: ["Owner", "Editor", "Viewer"],
  choice: (role: string, permission: string) => `${role}: ${permission}`,
  groups: [
    {
      name: "Projects",
      permissions: [
        { name: "View projects", on: [true, true, true] },
        { name: "Edit projects", on: [true, true, false] },
        { name: "Delete projects", on: [true, false, false] },
      ],
    },
    {
      name: "Workspace",
      permissions: [
        { name: "Invite people", on: [true, true, false] },
        { name: "See billing", on: [true, false, false] },
      ],
    },
  ],
  changes: (count: number) => `${count} unsaved ${count === 1 ? "change" : "changes"}`,
  saved: "Permissions are up to date.",
  discard: "Discard",
  save: "Save changes",
} as const;

const START = content.groups.flatMap((group) =>
  group.permissions.flatMap((permission) => permission.on.map((on, i) => ({ key: `${permission.name} ${i}`, on }))),
);

const ON = START.filter((item) => item.on).map((item) => item.key);

/** Every permission by role in one table. The first role is locked, and nothing changes until you save. */
@Component({
  selector: "app-roles-permissions",
  imports: [Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow],
  host: { class: "contents" },
  template: `
    <div class="flex w-full flex-col gap-4">
      <div>
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div liteTable>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ content.permission }}</th>
            @for (role of content.roles; track role) {
              <th liteTableHead class="w-24 text-center">{{ role }}</th>
            }
          </tr>
        </thead>
        @for (group of content.groups; track group.name) {
          <tbody liteTableBody>
            <tr liteTableRow class="border-t bg-surface hover:bg-surface">
              <th liteTableHead scope="rowgroup" [attr.colspan]="content.roles.length + 1">{{ group.name }}</th>
            </tr>
            @for (permission of group.permissions; track permission.name) {
              <tr liteTableRow>
                <td liteTableCell>{{ permission.name }}</td>
                @for (role of content.roles; track role; let i = $index) {
                  <td liteTableCell class="text-center">
                    <button
                      liteCheckbox
                      class="align-middle"
                      [aria-label]="content.choice(role, permission.name)"
                      [disabled]="i === 0"
                      [checked]="now().includes(permission.name + ' ' + i)"
                      (checkedChange)="now.set($event ? [...now(), (permission.name + ' ' + i)] : now().filter((other) => other !== (permission.name + ' ' + i)))"
                    ></button>
                  </td>
                }
              </tr>
            }
          </tbody>
        }
      </div>
      <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p role="status" class="text-small text-fg-muted">{{ changes() ? content.changes(changes()) : content.saved }}</p>
        @if (changes() > 0) {
          <div class="flex gap-2">
            <button liteButton size="sm" variant="ghost" (click)="now.set(saved())">{{ content.discard }}</button>
            <button liteButton size="sm" (click)="saved.set(now())">{{ content.save }}</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class RolesPermissions {
  protected readonly saved = signal(ON);
  protected readonly now = signal(ON);
  protected readonly changes = computed(() => START.filter(({ key }) => this.saved().includes(key) !== this.now().includes(key)).length);
  protected readonly content = content;
}
