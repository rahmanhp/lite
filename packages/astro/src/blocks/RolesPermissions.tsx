/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Roles and permissions",
  lead: "What each role can do. Owners can always do everything.",
  permission: "Permission",
  roles: ["Owner", "Editor", "Viewer"],
  choice: (role: string, permission: string) => `${role}: ${permission}`,
  groups: [
    { name: "Projects", permissions: [{ name: "View projects", on: [true, true, true] }, { name: "Edit projects", on: [true, true, false] }, { name: "Delete projects", on: [true, false, false] }] },
    { name: "Workspace", permissions: [{ name: "Invite people", on: [true, true, false] }, { name: "See billing", on: [true, false, false] }] },
  ],
  changes: (count: number) => `${count} unsaved ${count === 1 ? "change" : "changes"}`,
  saved: "Permissions are up to date.",
  discard: "Discard",
  save: "Save changes",
} as const;
const START = content.groups.flatMap((group) => group.permissions.flatMap((permission) => permission.on.map((on, i) => ({ key: `${permission.name} ${i}`, on }))));
const ON = START.filter((item) => item.on).map((item) => item.key);
/** Every permission by role in one table. The first role is locked, and nothing changes until you save. */
export function RolesPermissions() {
  const [saved, setSaved] = useState(ON);
  const [now, setNow] = useState(ON);
  const changes = START.filter(({ key }) => saved.includes(key) !== now.includes(key)).length;
  return (
    <div className="flex w-full flex-col gap-4">
      <div>
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{content.permission}</TableHead>
            {content.roles.map((role) => (
              <TableHead key={role} className="w-24 text-center">
                {role}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        {content.groups.map((group) => (
          <TableBody key={group.name}>
            <TableRow className="border-t bg-surface hover:bg-surface">
              <TableHead scope="rowgroup" colSpan={content.roles.length + 1}>
                {group.name}
              </TableHead>
            </TableRow>
            {group.permissions.map((permission) => (
              <TableRow key={permission.name}>
                <TableCell>{permission.name}</TableCell>
                {content.roles.map((role, i) => {
                  const key = `${permission.name} ${i}`;
                  return (
                    <TableCell key={role} className="text-center">
                      <Checkbox
                        className="align-middle"
                        aria-label={content.choice(role, permission.name)}
                        disabled={i === 0}
                        checked={now.includes(key)}
                        onCheckedChange={(on) => setNow(on ? [...now, key] : now.filter((other) => other !== key))}
                      />
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        ))}
      </Table>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-small text-fg-muted">
          {changes ? content.changes(changes) : content.saved}
        </p>
        {changes > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setNow(saved)}>
              {content.discard}
            </Button>
            <Button size="sm" onClick={() => setSaved(now)}>
              {content.save}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
