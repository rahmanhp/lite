<script setup lang="ts">
import { computed, shallowRef } from "vue";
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

const saved = shallowRef(ON);
const now = shallowRef(ON);
const changes = computed(() => START.filter(({ key }) => saved.value.includes(key) !== now.value.includes(key)).length);
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div>
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{{ content.permission }}</TableHead>
          <TableHead v-for="role in content.roles" :key="role" class="w-24 text-center">{{ role }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody v-for="group in content.groups" :key="group.name">
        <TableRow class="border-t bg-surface hover:bg-surface">
          <TableHead scope="rowgroup" :colspan="content.roles.length + 1">{{ group.name }}</TableHead>
        </TableRow>
        <TableRow v-for="permission in group.permissions" :key="permission.name">
          <TableCell>{{ permission.name }}</TableCell>
          <TableCell v-for="(role, i) in content.roles" :key="role" class="text-center">
            <Checkbox
              class="align-middle"
              :aria-label="content.choice(role, permission.name)"
              :disabled="i === 0"
              :model-value="now.includes(`${permission.name} ${i}`)"
              @update:model-value="
                now = $event ? [...now, `${permission.name} ${i}`] : now.filter((other) => other !== `${permission.name} ${i}`)
              "
            />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
      <p role="status" class="text-small text-fg-muted">{{ changes ? content.changes(changes) : content.saved }}</p>
      <div v-if="changes > 0" class="flex gap-2">
        <Button size="sm" variant="ghost" @click="now = saved">{{ content.discard }}</Button>
        <Button size="sm" @click="saved = now">{{ content.save }}</Button>
      </div>
    </div>
  </div>
</template>
