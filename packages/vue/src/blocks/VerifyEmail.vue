<script setup lang="ts">
import { EnvelopeStrokeIcon } from "@liteds/icons-vue";
import { ref, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  title: "Check your inbox",
  before: "We sent a link to",
  email: "ana@example.com",
  after: "Open it to finish creating your account. It works for 24 hours.",
  open: "Open email app",
  resend: "Send it again",
  wait: (seconds: number) => `Send it again in ${seconds}s`,
  sent: "Sent. It can take a minute to arrive.",
  hint: "Nothing there? Look in spam, or",
  change: "use another email",
} as const;

const WAIT = 30;

/** After sign-up: where the link went, how long it works, and what to do when it does not arrive. */

const seconds = ref(0);
const sent = ref(false);
watchPostEffect((onCleanup) => {
  if (seconds.value === 0) return;
  const timer = setTimeout(() => (seconds.value = seconds.value - 1), 1000);
  onCleanup(() => clearTimeout(timer));
});

function onButtonClick() {
  if (seconds.value > 0) return;
  sent.value = true;
  seconds.value = WAIT;
}
</script>

<template>
  <Card class="w-full max-w-105 items-center gap-5 p-8 text-center">
    <span class="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link">
      <EnvelopeStrokeIcon aria-hidden="true" class="size-6" />
    </span>
    <div class="flex flex-col gap-2">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">
        {{ content.before }} <span class="font-medium text-fg">{{ content.email }}</span
        >. {{ content.after }}
      </p>
    </div>
    <div class="flex w-full flex-col gap-2">
      <Button class="w-full" as-child>
        <a href="mailto:">{{ content.open }}</a>
      </Button>
      <!-- Stays focusable while it waits, so the focus is not lost after a press. -->
      <Button
        variant="secondary"
        class="w-full tabular-nums aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        :aria-disabled="seconds > 0 || undefined"
        @click="onButtonClick"
        >{{ seconds > 0 ? content.wait(seconds) : content.resend }}</Button
      >
    </div>
    <p role="status" class="text-caption text-success empty:hidden">{{ sent ? content.sent : null }}</p>
    <p class="text-caption text-fg-muted">
      {{ content.hint }} <Link href="#" class="text-caption">{{ content.change }}</Link
      >.
    </p>
  </Card>
</template>
