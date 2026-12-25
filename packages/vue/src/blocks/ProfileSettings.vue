<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  title: "Profile",
  lead: "This is what other people in your workspace see.",
  initials: "AP",
  photo: "Photo",
  photoHint: "JPG or PNG, at least 200 by 200 pixels.",
  change: "Change photo",
  name: "Name",
  role: "Role",
  bio: "About",
  bioHint: (left: number) => `${left} characters left`,
  timezone: "Time zone",
  timezones: { jakarta: "Jakarta (GMT+7)", singapore: "Singapore (GMT+8)", london: "London (GMT+0)" },
  unsaved: "You have unsaved changes.",
  saved: "Your profile is saved.",
  discard: "Discard",
  save: "Save changes",
} as const;

const START = {
  name: "Ana Putri",
  role: "Product designer",
  bio: "I design the parts of Lite that you never notice.",
  timezone: "jakarta",
};

const LIMIT = 160;

/** Photo, name, role and time zone, with a save bar that appears only when something changed. */

const saved = shallowRef(START);
const draft = shallowRef(START);
const message = ref("");
const changed = computed(() => (Object.keys(START) as (keyof typeof START)[]).some((key) => draft.value[key] !== saved.value[key]));
const edit = (change: Partial<typeof START>) => {
  draft.value = { ...draft.value, ...change };
  message.value = "";
};

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  saved.value = draft.value;
  message.value = content.saved;
}
</script>

<template>
  <div class="w-full max-w-160 @container">
    <Card class="gap-0 overflow-hidden p-0">
      <form @submit="onFormSubmit">
        <div class="flex flex-col gap-5 p-4 @sm:p-6">
          <div class="flex flex-col gap-1">
            <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
            <p class="text-small text-fg-muted">{{ content.lead }}</p>
          </div>
          <div class="flex items-center gap-4">
            <Avatar :size="56" role="img" :aria-label="content.photo">
              <AvatarFallback>{{ content.initials }}</AvatarFallback>
            </Avatar>
            <div class="flex min-w-0 flex-col items-start gap-1.5">
              <Button size="sm" variant="secondary">{{ content.change }}</Button>
              <p class="text-caption text-fg-muted">{{ content.photoHint }}</p>
            </div>
          </div>
          <div class="grid gap-4 @min-[30rem]:grid-cols-2">
            <Field>
              <FieldLabel>{{ content.name }}</FieldLabel>
              <FieldControl>
                <Input autocomplete="name" :value="draft.name" @input="edit({ name: ($event.target as HTMLInputElement).value })" />
              </FieldControl>
            </Field>
            <Field>
              <FieldLabel>{{ content.role }}</FieldLabel>
              <FieldControl>
                <Input
                  autocomplete="organization-title"
                  :value="draft.role"
                  @input="edit({ role: ($event.target as HTMLInputElement).value })"
                />
              </FieldControl>
            </Field>
          </div>
          <Field>
            <FieldLabel>{{ content.bio }}</FieldLabel>
            <FieldControl>
              <Textarea
                :rows="3"
                :maxlength="LIMIT"
                :value="draft.bio"
                @input="edit({ bio: ($event.target as HTMLTextAreaElement).value })"
              />
            </FieldControl>
            <FieldMessage>{{ content.bioHint(LIMIT - draft.bio.length) }}</FieldMessage>
          </Field>
          <Field>
            <FieldLabel>{{ content.timezone }}</FieldLabel>
            <Select :model-value="draft.timezone" @update:model-value="edit({ timezone: $event })">
              <FieldControl>
                <SelectTrigger class="w-full">
                  <SelectValue />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                <SelectItem v-for="[value, label] in Object.entries(content.timezones)" :key="value" :value="value">{{ label }}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <div
          role="status"
          class="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-small text-fg-muted empty:hidden @sm:px-6"
        >
          <template v-if="changed">
            {{ content.unsaved }}
            <div class="flex gap-2">
              <Button size="sm" variant="ghost" @click="draft = saved">{{ content.discard }}</Button>
              <Button size="sm" type="submit">{{ content.save }}</Button>
            </div>
          </template>
          <template v-else>{{ message || null }}</template>
        </div>
      </form>
    </Card>
  </div>
</template>
