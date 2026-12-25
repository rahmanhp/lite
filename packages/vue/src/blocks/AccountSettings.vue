<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  nav: "Settings",
  sections: ["Profile", "Notifications", "Appearance", "Security", "Billing"],
  title: "Notifications",
  lead: "Choose what Lite tells you about.",
  toggles: [
    { label: "Product updates", text: "New components, kits and releases.", on: true },
    { label: "Comments", text: "When someone replies to you.", on: true },
    { label: "Weekly digest", text: "A summary every Monday.", on: false },
  ],
  language: "Email language",
  languageText: "Used for every message we send.",
  languages: { en: "English", id: "Bahasa Indonesia" },
  cancel: "Cancel",
  save: "Save changes",
} as const;

/** Settings with side navigation and grouped rows; the navigation moves above the form on narrow screens. */
</script>

<template>
  <div class="w-full @container">
    <Card class="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-[12rem_1fr]">
      <nav :aria-label="content.nav" class="min-w-0 border-b border-line bg-surface p-3 @sm:border-r @sm:border-b-0">
        <ul class="flex gap-1 overflow-x-auto @sm:flex-col">
          <li v-for="section in content.sections" :key="section">
            <a
              href="#"
              :aria-current="section === content.title ? 'page' : undefined"
              :class="
                cn(
                  'block rounded-md px-3 py-2 text-small whitespace-nowrap text-fg-muted transition-colors hover:bg-muted hover:text-fg',
                  'aria-[current=page]:bg-bg aria-[current=page]:font-medium aria-[current=page]:text-fg',
                )
              "
            >
              {{ section }}
            </a>
          </li>
        </ul>
      </nav>
      <form class="flex min-w-0 flex-col p-4 @sm:p-6" @submit="$event.preventDefault()">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
        <div class="mt-4 flex flex-col divide-y divide-line">
          <div v-for="(toggle, i) in content.toggles" :key="toggle.label" class="flex items-center justify-between gap-4 py-3">
            <div>
              <Label :for="`settings-toggle-${i}`">{{ toggle.label }}</Label>
              <p :id="`settings-toggle-${i}-text`" class="text-caption text-fg-muted">{{ toggle.text }}</p>
            </div>
            <Switch :id="`settings-toggle-${i}`" :default-value="toggle.on" :aria-describedby="`settings-toggle-${i}-text`" />
          </div>
          <div class="flex flex-wrap items-center justify-between gap-4 py-3">
            <div>
              <Label for="settings-language">{{ content.language }}</Label>
              <p class="text-caption text-fg-muted">{{ content.languageText }}</p>
            </div>
            <Select default-value="en">
              <SelectTrigger id="settings-language" class="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="[value, label] in Object.entries(content.languages)" :key="value" :value="value">{{ label }}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div class="mt-4 flex flex-wrap justify-end gap-3">
          <Button variant="ghost">{{ content.cancel }}</Button>
          <Button type="submit">{{ content.save }}</Button>
        </div>
      </form>
    </Card>
  </div>
</template>
