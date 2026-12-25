<script setup lang="ts">
import { BellStrokeIcon, CameraStrokeIcon, CheckCircleStrokeIcon, LocationStrokeIcon } from "@liteds/icons-vue";
import { shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  title: "Before you start",
  lead: "Allow only what you need. You can change this later in Settings.",
  allow: "Allow",
  allowed: "Allowed",
  label: (name: string) => `Allow ${name.toLowerCase()}`,
  permissions: [
    { name: "Notifications", text: "Hear about replies and due dates. No marketing." },
    { name: "Camera", text: "Scan a document straight into a project." },
    { name: "Location", text: "Find meeting rooms near you, only while the app is open." },
  ],
  later: "Not now",
  next: "Continue",
} as const;

const ICONS = [BellStrokeIcon, CameraStrokeIcon, LocationStrokeIcon];

/** Why each permission helps, before the system asks. Every one is optional, and people can go on without them. */

const allowed = shallowRef<string[]>([]);
</script>

<template>
  <Card class="w-full max-w-120 gap-5 p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <ul class="flex flex-col gap-4">
      <li v-for="(permission, i) in content.permissions" :key="permission.name" class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-link">
          <component :is="ICONS[i]" aria-hidden="true" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-small font-medium">{{ permission.name }}</p>
          <p class="text-caption text-fg-muted">{{ permission.text }}</p>
        </div>
        <!-- Call the browser here, such as `Notification.requestPermission()`, and keep its answer. -->
        <Button
          size="sm"
          :variant="allowed.includes(permission.name) ? 'ghost' : 'secondary'"
          :aria-label="content.label(permission.name)"
          :aria-pressed="allowed.includes(permission.name)"
          :class="allowed.includes(permission.name) ? 'text-success' : undefined"
          @click="
            allowed = allowed.includes(permission.name) ? allowed.filter((name) => name !== permission.name) : [...allowed, permission.name]
          "
        >
          <CheckCircleStrokeIcon v-if="allowed.includes(permission.name)" aria-hidden="true" />{{
            allowed.includes(permission.name) ? content.allowed : content.allow
          }}</Button
        >
      </li>
    </ul>
    <Button class="w-full" :variant="allowed.length > 0 ? 'primary' : 'ghost'">{{
      allowed.length > 0 ? content.next : content.later
    }}</Button>
  </Card>
</template>
