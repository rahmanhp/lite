<script setup lang="ts">
import { DeviceMobileStrokeIcon, FingerprintStrokeIcon, LaptopStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** Example content: replace it with your own. */
const content = {
  title: "Security",
  lead: "How you sign in, and where you are signed in now.",
  twoStep: "Two-step sign-in",
  twoStepText: "Ask for a code from your authenticator app.",
  passkey: { name: "MacBook passkey", text: "Added 12 November, last used today", add: "Add passkey" },
  passkeys: "Passkeys",
  sessions: "Active sessions",
  current: "This device",
  signOut: "Sign out",
  signOutOf: (name: string) => `Sign out of ${name}`,
  signOutAll: "Sign out of all other devices",
  signedOut: (name: string) => `${name} is signed out.`,
  signedOutAll: "All other devices are signed out.",
  devices: [
    { name: "Chrome on macOS", text: "Jakarta, now", phone: false, current: true },
    { name: "Lite on iPhone", text: "Jakarta, 2 hours ago", phone: true, current: false },
    { name: "Safari on iPad", text: "Bandung, 3 days ago", phone: true, current: false },
  ],
} as const;

const tile = "flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted";

/** Two-step sign-in, passkeys and the devices in use, each with a way to sign it out. */

const devices = shallowRef<readonly (typeof content.devices)[number][]>(content.devices);
const message = ref("");

function onButtonClick() {
  devices.value = devices.value.filter((device) => device.current);
  message.value = content.signedOutAll;
}
</script>

<template>
  <Card class="w-full max-w-160 gap-6 p-4 sm:p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
      <div>
        <Label for="security-two-step">{{ content.twoStep }}</Label>
        <p id="security-two-step-text" class="text-caption text-fg-muted">{{ content.twoStepText }}</p>
      </div>
      <Switch id="security-two-step" :default-value="true" aria-describedby="security-two-step-text" />
    </div>
    <section aria-labelledby="security-passkeys" class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-3">
        <h3 id="security-passkeys" class="text-small font-semibold">{{ content.passkeys }}</h3>
        <Button size="sm" variant="secondary">{{ content.passkey.add }}</Button>
      </div>
      <div class="flex items-center gap-3">
        <span :class="tile">
          <FingerprintStrokeIcon aria-hidden="true" class="size-4.5" />
        </span>
        <div class="min-w-0">
          <p class="text-small font-medium">{{ content.passkey.name }}</p>
          <p class="text-caption text-fg-muted">{{ content.passkey.text }}</p>
        </div>
      </div>
    </section>
    <section aria-labelledby="security-sessions" class="flex flex-col gap-1">
      <h3 id="security-sessions" class="text-small font-semibold">{{ content.sessions }}</h3>
      <ul class="divide-y divide-line">
        <li v-for="device in devices" :key="device.name" class="flex items-center gap-3 py-3">
          <span :class="tile">
            <component :is="device.phone ? DeviceMobileStrokeIcon : LaptopStrokeIcon" aria-hidden="true" class="size-4.5" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-small font-medium">{{ device.name }}</p>
            <p class="text-caption text-fg-muted">{{ device.text }}</p>
          </div>
          <Badge v-if="device.current" variant="success">{{ content.current }}</Badge>
          <Button
            v-else
            size="sm"
            variant="ghost"
            :aria-label="content.signOutOf(device.name)"
            @click="
              () => {
                devices = devices.filter((other) => other !== device);
                message = content.signedOut(device.name);
              }
            "
          >
            {{ content.signOut }}
          </Button>
        </li>
      </ul>
      <Button v-if="devices.length > 1" size="sm" variant="secondary" class="self-start" @click="onButtonClick">
        {{ content.signOutAll }}
      </Button>
      <p role="status" class="pt-2 text-caption text-fg-muted empty:hidden">{{ message || null }}</p>
    </section>
  </Card>
</template>
