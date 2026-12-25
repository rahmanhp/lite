<script setup lang="ts">
import { CheckCircleStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "One service is slow",
  lead: "Everything else works as it should. Checked one minute ago.",
  follow: "Tell me when it is fixed",
  following: "We will tell you",
  states: { good: "Works", slow: "Slow", down: "Down" },
  days: "Last 30 days",
  today: "Today",
  uptime: (share: string) => `${share} up`,
  summary: (slow: number, down: number) => `${slow} slow days, ${down} days with an outage in the last 30 days`,
  /** The days that were not good, counted back from today (0). */
  services: [
    { name: "Website", state: "good", uptime: "100%", days: {} },
    { name: "Sign-in", state: "good", uptime: "99.98%", days: { 17: "slow" } },
    { name: "File uploads", state: "slow", uptime: "99.41%", days: { 0: "slow", 9: "down", 10: "slow" } },
    { name: "Email", state: "good", uptime: "99.95%", days: { 22: "slow" } },
  ] as { name: string; state: State; uptime: string; days: Record<number, State> }[],
  incident: "Uploads take longer than usual",
  now: "Being fixed",
  updates: [
    { time: "10:42", text: "We found the cause and are adding servers. Uploads are getting faster." },
    { time: "10:15", text: "Files over 50 MB can take several minutes. Nothing gets lost." },
    { time: "10:02", text: "We see slow uploads and are looking into it." },
  ],
};

type State = "good" | "slow" | "down";

const TONES = { good: "success", slow: "warning", down: "danger" } as const;

const BARS = { good: "bg-success", slow: "bg-warning", down: "bg-danger" };

/** Is it down, or is it me? The answer first, then the open problem with its updates, then every service. */

const follows = ref(false);
</script>

<template>
  <div class="flex w-full max-w-200 flex-col gap-4 @container">
    <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-warning-subtle p-5">
      <div class="min-w-0 flex-1 basis-65">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small">{{ content.lead }}</p>
      </div>
      <Button variant="secondary" :aria-pressed="follows" @click="follows = !follows">
        <CheckCircleStrokeIcon v-if="follows" aria-hidden="true" />{{ follows ? content.following : content.follow }}</Button
      >
    </div>
    <Card>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-body font-semibold">{{ content.incident }}</h3>
        <Badge variant="warning">{{ content.now }}</Badge>
      </div>
      <ol class="flex flex-col gap-3 text-small">
        <li v-for="(update, i) in content.updates" :key="update.time" class="flex gap-3">
          <span class="w-10 shrink-0 text-fg-muted tabular-nums">{{ update.time }}</span>
          <span :class="cn(i > 0 && 'text-fg-muted')">{{ update.text }}</span>
        </li>
      </ol>
    </Card>
    <Card class="gap-6">
      <section v-for="service in content.services" :key="service.name" :aria-label="service.name">
        <div class="flex items-center justify-between gap-3">
          <h3 class="text-small font-semibold">{{ service.name }}</h3>
          <StatusIndicator size="sm" :tone="TONES[service.state]" :pulse="service.state !== 'good'">{{
            content.states[service.state]
          }}</StatusIndicator>
        </div>
        <div
          role="img"
          :aria-label="
            content.summary(
              Object.values(service.days).filter((day) => day === 'slow').length,
              Object.values(service.days).filter((day) => day === 'down').length,
            )
          "
          class="mt-2 flex h-8 gap-0.5"
        >
          <span v-for="(_, i) in 30" :key="i" :class="cn('flex-1 rounded-sm', BARS[service.days[29 - i] ?? 'good'])"></span>
        </div>
        <p class="mt-1.5 flex justify-between text-caption text-fg-muted">
          <span>{{ content.days }}</span>
          <span>{{ content.uptime(service.uptime) }}</span>
          <span>{{ content.today }}</span>
        </p>
      </section>
    </Card>
  </div>
</template>
