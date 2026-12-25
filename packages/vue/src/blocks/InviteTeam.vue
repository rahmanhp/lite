<script setup lang="ts">
import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { shallowRef, useTemplateRef } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Example content: replace it with your own. */
const content = {
  title: "Invite your team",
  lead: "They will get an email with a link to join.",
  email: (n: number) => `Email of person ${n}`,
  role: (n: number) => `Role of person ${n}`,
  remove: (n: number) => `Remove person ${n}`,
  placeholder: "name@example.com",
  roles: { viewer: "Viewer", editor: "Editor", admin: "Admin" },
  add: "Add another",
  skip: "Skip for now",
  send: "Send invites",
} as const;

/** One row per person with an email and a role, and a way to do it later. */

const rows = shallowRef([0, 1]);
let next = 2;
const list = useTemplateRef<HTMLUListElement>("list");
const add = () => {
  rows.value = [...rows.value, next];
  next += 1;
};
const remove = (row: number) => {
  rows.value = rows.value.filter((other) => other !== row);
  // The removed button had the focus: keep it in the list.
  list.value?.querySelector("input")?.focus();
};
</script>

<template>
  <Card class="w-full max-w-130 gap-5 p-6 @container">
    <div class="flex flex-col gap-1">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <form class="flex flex-col gap-4" @submit="$event.preventDefault()">
      <ul ref="list" class="flex flex-col gap-3">
        <li v-for="(row, i) in rows" :key="row" class="flex flex-wrap items-center gap-2">
          <Input
            type="email"
            :aria-label="content.email(i + 1)"
            :placeholder="content.placeholder"
            class="w-full min-w-0 @min-[24rem]:w-auto @min-[24rem]:flex-1"
          />
          <Select default-value="editor">
            <SelectTrigger :aria-label="content.role(i + 1)" class="flex-1 @min-[24rem]:w-28 @min-[24rem]:flex-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="[value, label] in Object.entries(content.roles)" :key="value" :value="value">{{ label }}</SelectItem>
            </SelectContent>
          </Select>
          <IconButton
            v-if="rows.length > 1"
            size="sm"
            :aria-label="content.remove(i + 1)"
            class="shrink-0 text-fg-muted"
            @click="remove(row)"
          >
            <CancelStrokeIcon />
          </IconButton>
        </li>
      </ul>
      <Button variant="ghost" size="sm" class="self-start text-link" @click="add">
        <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button
      >
      <div class="flex flex-wrap justify-end gap-3">
        <Button variant="ghost">{{ content.skip }}</Button>
        <Button type="submit">{{ content.send }}</Button>
      </div>
    </form>
  </Card>
</template>
