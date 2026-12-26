<script lang="ts">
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

  let saved = $state.raw(ON);
  let now = $state.raw(ON);
  const changes = $derived(START.filter(({ key }) => saved.includes(key) !== now.includes(key)).length);
</script>

<div class="flex w-full flex-col gap-4">
  <div>
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>
          {content.permission}
        </TableHead>
        {#each content.roles as role (role)}
          <TableHead class="w-24 text-center">
            {role}
          </TableHead>
        {/each}
      </TableRow>
    </TableHeader>
    {#each content.groups as group (group.name)}
      <TableBody>
        <TableRow class="border-t bg-surface hover:bg-surface">
          <TableHead scope="rowgroup" colspan={content.roles.length + 1}>
            {group.name}
          </TableHead>
        </TableRow>
        {#each group.permissions as permission (permission.name)}
          <TableRow>
            <TableCell>
              {permission.name}
            </TableCell>
            {#each content.roles as role, i (role)}
              {@const key = `${permission.name} ${i}`}
              <TableCell class="text-center">
                <Checkbox
                  class="align-middle"
                  aria-label={content.choice(role, permission.name)}
                  disabled={i === 0}
                  checked={now.includes(key)}
                  onCheckedChange={(on) => (now = on ? [...now, key] : now.filter((other) => other !== key))}
                />
              </TableCell>
            {/each}
          </TableRow>
        {/each}
      </TableBody>
    {/each}
  </Table>
  <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
    <p role="status" class="text-small text-fg-muted">{changes ? content.changes(changes) : content.saved}</p>
    {#if changes > 0}
      <div class="flex gap-2">
        <Button size="sm" variant="ghost" onclick={() => (now = saved)}>
          {content.discard}
        </Button>
        <Button size="sm" onclick={() => (saved = now)}>
          {content.save}
        </Button>
      </div>
    {/if}
  </div>
</div>
