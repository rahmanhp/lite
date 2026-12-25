<script setup lang="ts">
import { ref } from "vue";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import NotificationSettingsHour from "./NotificationSettingsHour.vue";
import { content } from "./notification-settings";

/** Events in rows and channels in columns, with quiet hours for push. */

const quiet = ref(true);
</script>

<template>
  <Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <table class="w-full text-left text-small">
      <thead>
        <tr class="border-b border-line text-caption text-fg-muted">
          <th scope="col" class="py-2 font-medium">{{ content.event }}</th>
          <th v-for="channel in content.channels" :key="channel" scope="col" class="w-16 py-2 text-center font-medium">{{ channel }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        <tr v-for="event in content.events" :key="event.name">
          <th scope="row" class="py-3 pr-3 font-regular">
            <span class="block font-medium">{{ event.name }}</span>
            <span class="block text-caption font-regular text-fg-muted">{{ event.text }}</span>
          </th>
          <td v-for="(channel, i) in content.channels" :key="channel" class="py-3 text-center align-middle">
            <Checkbox :default-value="event.on[i]" :aria-label="content.choice(event.name, channel)" class="align-middle" />
          </td>
        </tr>
      </tbody>
    </table>
    <div class="flex flex-col gap-4 rounded-lg border border-line p-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <Label for="notification-quiet">{{ content.quiet }}</Label>
          <p id="notification-quiet-text" class="text-caption text-fg-muted">{{ content.quietText }}</p>
        </div>
        <Switch v-model="quiet" id="notification-quiet" aria-describedby="notification-quiet-text" />
      </div>
      <div v-if="quiet" class="flex flex-wrap gap-4">
        <NotificationSettingsHour id="notification-from" :label="content.from" value="22:00" />
        <NotificationSettingsHour id="notification-to" :label="content.to" value="07:00" />
      </div>
    </div>
  </Card>
</template>
