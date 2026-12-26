<script setup lang="ts">
import { elementOf, vFocus } from "@/lib/focus";
import { CheckCircleStrokeIcon, KeyStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { type ComponentPublicInstance, ref, shallowRef, useTemplateRef } from "vue";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyField } from "@/components/ui/copy-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Access = "read" | "write";

type Key = { id: string; name: string; end: string; access: Access; used: string };

/** Example content: replace it with your own. */
const content = {
  title: "API keys",
  lead: "A key lets other software work with your account. Use a separate one for each place.",
  create: "Create key",
  name: "Name",
  namePlaceholder: "Where you will use it, such as Website",
  access: "Access",
  levels: { read: "Read only", write: "Read and write" } as Record<Access, string>,
  save: "Create",
  cancel: "Cancel",
  ready: (name: string) => `${name} is ready`,
  once: "Copy the key now. For your safety it is shown only this time.",
  key: "New key",
  /** Make the key on your server. This one is an example. */
  secret: "lite_example_7Qm2vX9cTb4LpR8s",
  end: "8s",
  done: "I have copied it",
  list: "Your keys",
  never: "Not used yet",
  remove: "Remove",
  removeName: (name: string) => `Remove ${name}`,
  ask: (name: string) => `Remove ${name}?`,
  askText: "Software that uses this key stops working at once. This cannot be undone.",
  keep: "Keep it",
  empty: "You have no keys yet.",
  keys: [
    { id: "website", name: "Website", end: "4kQd", access: "read", used: "Used 5 minutes ago" },
    { id: "backup", name: "Nightly backup", end: "p0Wz", access: "write", used: "Used last night" },
    { id: "old", name: "Old mobile app", end: "9hTs", access: "write", used: "Last used 14 August" },
  ] as Key[],
};

/** Keys for other software: create one, copy it the one time it is shown, and remove the ones nobody uses. */

const keys = shallowRef(content.keys);
const creating = ref(false);
const fresh = ref("");
let count = 0;
const create = useTemplateRef<ComponentPublicInstance>("create");

function onButtonClick() {
  creating.value = true;
  fresh.value = "";
}

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  const data = new FormData(event.currentTarget as HTMLFormElement);
  const name = String(data.get("name"));
  count += 1;
  keys.value = [{ id: `key-${count}`, name, end: content.end, access: data.get("access") as Access, used: content.never }, ...keys.value];
  fresh.value = name;
  creating.value = false;
}

function onButtonClick2() {
  fresh.value = "";
  elementOf(create.value)?.focus();
}
</script>

<template>
  <div class="w-full max-w-180 @container">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 flex-1 basis-64">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <Button ref="create" size="sm" :disabled="creating" @click="onButtonClick">
        <PlusStrokeIcon aria-hidden="true" />{{ content.create }}</Button
      >
    </div>
    <form
      v-if="creating"
      class="mt-5 grid gap-4 rounded-lg border border-line bg-bg p-4 @min-[34rem]:grid-cols-[1fr_11rem]"
      @submit="onFormSubmit"
    >
      <div class="flex flex-col gap-1.5">
        <Label for="api-keys-name">{{ content.name }}</Label>
        <Input id="api-keys-name" name="name" required v-focus autocomplete="off" :placeholder="content.namePlaceholder" />
      </div>
      <div class="flex flex-col gap-1.5">
        <Label for="api-keys-access">{{ content.access }}</Label>
        <Select name="access" default-value="read">
          <SelectTrigger id="api-keys-access" class="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="[value, label] in Object.entries(content.levels)" :key="value" :value="value">{{ label }}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div class="flex justify-end gap-2 @min-[34rem]:col-span-2">
        <Button type="button" size="sm" variant="ghost" @click="creating = false">{{ content.cancel }}</Button>
        <Button type="submit" size="sm">{{ content.save }}</Button>
      </div>
    </form>
    <section v-if="fresh" aria-labelledby="api-keys-ready" class="mt-5 flex flex-col gap-3 rounded-lg border border-line bg-bg p-4">
      <div role="status" class="flex gap-3">
        <CheckCircleStrokeIcon aria-hidden="true" class="size-5 shrink-0 text-success" />
        <div>
          <h3 id="api-keys-ready" class="text-small font-semibold">{{ content.ready(fresh) }}</h3>
          <p class="text-small text-fg-muted">{{ content.once }}</p>
        </div>
      </div>
      <CopyField :aria-label="content.key" :value="content.secret" />
      <Button size="sm" variant="secondary" class="self-end" @click="onButtonClick2">{{ content.done }}</Button>
    </section>
    <ul v-if="keys.length > 0" :aria-label="content.list" class="mt-5 divide-y divide-line rounded-lg border border-line bg-bg">
      <li v-for="key in keys" :key="key.id" class="flex items-center gap-3 p-4">
        <span class="hidden size-9 shrink-0 items-center justify-center rounded-md bg-muted @min-[30rem]:flex">
          <KeyStrokeIcon aria-hidden="true" class="size-4" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-small font-medium">
            {{ key.name }}<Badge variant="secondary">{{ content.levels[key.access] }}</Badge>
          </p>
          <p class="mt-0.5 text-caption text-fg-muted">
            <code class="font-mono">…{{ key.end }}</code> · {{ key.used }}
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button size="sm" variant="ghost" :aria-label="content.removeName(key.name)">{{ content.remove }}</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>{{ content.ask(key.name) }}</AlertDialogTitle>
            <AlertDialogDescription>{{ content.askText }}</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>{{ content.keep }}</AlertDialogCancel>
              <AlertDialogAction tone="destructive" @click="keys = keys.filter((other) => other.id !== key.id)">{{
                content.remove
              }}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </li>
    </ul>
    <p v-else class="mt-5 rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{{ content.empty }}</p>
  </div>
</template>
