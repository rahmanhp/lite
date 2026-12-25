<script setup lang="ts">
import { GlobeSimpleStrokeIcon, LockStrokeIcon, ShareStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PeoplePicker } from "@/components/ui/people-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Example content: replace it with your own. */
const content = {
  file: "Launch plan",
  fileText: "Edited by Ana 10 minutes ago",
  open: "Share",
  title: "Share “Launch plan”",
  text: "People you add get an email with the link.",
  add: "Add people",
  placeholder: "Name or email",
  invite: "Invite",
  role: "They can",
  roles: { view: "Can view", comment: "Can comment", edit: "Can edit" },
  remove: "Remove",
  roleOf: (name: string) => `Access of ${name}`,
  who: "People with access",
  owner: "Owner",
  invited: (count: number) => (count === 1 ? "1 person invited" : `${count} people invited`),
  removed: (name: string) => `${name} no longer has access`,
  general: "Anyone else",
  access: { off: "Only people above", link: "Anyone with the link" },
  accessText: { off: "The link opens only for people on the list.", link: "No sign-in needed. They can view." },
  link: "Link",
  address: "https://example.com/files/launch-plan",
  me: "ana",
  people: [
    { id: "ana", name: "Ana Putri", detail: "ana@example.com" },
    { id: "bima", name: "Bima Surya", detail: "bima@example.com" },
    { id: "citra", name: "Citra Lestari", detail: "citra@example.com" },
    { id: "dina", name: "Dina Kusuma", detail: "dina@example.com" },
    { id: "eko", name: "Eko Wijaya", detail: "eko@example.com" },
  ],
};

type Role = keyof typeof content.roles;

type Access = keyof typeof content.access;

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

/** Who can open a file: invite people with a role, change or remove access, and decide what the link does. */

const members = shallowRef<{ id: string; role: Role }[]>([{ id: "bima", role: "edit" }]);
const chosen = shallowRef<string[]>([]);
const role = ref<Role>("view");
const access = ref<Access>("off");
const message = ref("");
const person = (id: string) => content.people.find((other) => other.id === id)!;
const free = computed(() =>
  content.people.filter((other) => other.id !== content.me && !members.value.some((member) => member.id === other.id)),
);
const AccessIcon = computed(() => (access.value === "link" ? GlobeSimpleStrokeIcon : LockStrokeIcon));

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  if (chosen.value.length === 0) return;
  members.value = [...members.value, ...chosen.value.map((id) => ({ id, role: role.value }))];
  message.value = content.invited(chosen.value.length);
  chosen.value = [];
}
</script>

<template>
  <Card class="w-full max-w-120 flex-row items-center justify-between gap-4 p-4">
    <div class="min-w-0">
      <h2 class="truncate text-small font-semibold">{{ content.file }}</h2>
      <p class="truncate text-caption text-fg-muted">{{ content.fileText }}</p>
    </div>
    <Dialog @update:open="message = ''">
      <DialogTrigger as-child>
        <Button size="sm"> <ShareStrokeIcon aria-hidden="true" />{{ content.open }}</Button>
      </DialogTrigger>
      <DialogContent class="@container">
        <DialogHeader>
          <DialogTitle>{{ content.title }}</DialogTitle>
          <DialogDescription>{{ content.text }}</DialogDescription>
        </DialogHeader>
        <form class="flex flex-col gap-2" @submit="onFormSubmit">
          <PeoplePicker v-model="chosen" :aria-label="content.add" :placeholder="content.placeholder" :people="free" />
          <div class="flex justify-end gap-2">
            <Select :model-value="role" @update:model-value="role = $event as Role">
              <SelectTrigger size="sm" :aria-label="content.role" class="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="[value, label] in Object.entries(content.roles)" :key="value" :value="value">{{ label }}</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit" size="sm" :disabled="chosen.length === 0">{{ content.invite }}</Button>
          </div>
        </form>
        <section aria-labelledby="share-dialog-who" class="flex flex-col gap-3">
          <h3 id="share-dialog-who" class="text-small font-semibold">{{ content.who }}</h3>
          <ul class="flex flex-col gap-3">
            <li v-for="member in [{ id: content.me, role: null }, ...members]" :key="member.id" class="flex items-center gap-3">
              <Avatar :size="32">
                <AvatarFallback>{{ initials(person(member.id).name) }}</AvatarFallback>
              </Avatar>
              <div class="min-w-0 flex-1">
                <p class="truncate text-small font-medium">{{ person(member.id).name }}</p>
                <p class="truncate text-caption text-fg-muted">{{ person(member.id).detail }}</p>
              </div>
              <Select
                v-if="member.role"
                :model-value="member.role"
                @update:model-value="
                  (value: unknown) => {
                    if (value === 'remove') {
                      members = members.filter((other) => other.id !== member.id);
                      message = content.removed(person(member.id).name);
                    } else members = members.map((other) => (other.id === member.id ? { ...other, role: value as Role } : other));
                  }
                "
              >
                <SelectTrigger size="sm" :aria-label="content.roleOf(person(member.id).name)" class="w-36 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="[value, label] in Object.entries(content.roles)" :key="value" :value="value">{{ label }}</SelectItem>
                  <SelectItem value="remove">{{ content.remove }}</SelectItem>
                </SelectContent> </Select
              ><span v-else class="text-small text-fg-muted">{{ content.owner }}</span>
            </li>
          </ul>
        </section>
        <section aria-labelledby="share-dialog-general" class="flex flex-col gap-3 border-t border-line pt-4">
          <h3 id="share-dialog-general" class="text-small font-semibold">{{ content.general }}</h3>
          <div class="flex items-center gap-3">
            <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <component :is="AccessIcon" aria-hidden="true" class="size-4" />
            </span>
            <div class="min-w-0 flex-1">
              <Select :model-value="access" @update:model-value="access = $event as Access">
                <SelectTrigger size="sm" aria-labelledby="share-dialog-general" aria-describedby="share-dialog-access" class="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="[value, label] in Object.entries(content.access)" :key="value" :value="value">{{ label }}</SelectItem>
                </SelectContent>
              </Select>
              <p id="share-dialog-access" class="mt-1 text-caption text-fg-muted">{{ content.accessText[access] }}</p>
            </div>
          </div>
          <CopyField :aria-label="content.link" :value="content.address" />
        </section>
        <p role="status" class="text-caption text-fg-muted empty:hidden">{{ message || null }}</p>
      </DialogContent>
    </Dialog>
  </Card>
</template>
