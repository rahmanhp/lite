<script setup lang="ts">
import { vFocus } from "@/lib/focus";
import { ref, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Switch } from "@/components/ui/switch";

/** Example content: replace it with your own. */
const content = {
  title: "Cookies on this site",
  lead: "We need a few to keep you signed in. The rest are up to you.",
  policy: "Read the cookie policy",
  choose: "Choose",
  reject: "Only needed",
  accept: "Accept all",
  save: "Save choice",
  kinds: [
    { id: "needed", name: "Needed", text: "Sign-in, security and your language. Always on." },
    { id: "numbers", name: "Statistics", text: "Which pages people use, without names." },
    { id: "ads", name: "Marketing", text: "Remember which ad brought you here." },
  ],
  saved: "Your choice is saved.",
  change: "Change cookies",
} as const;

/** A cookie notice where saying no is as easy as saying yes, and each kind can be chosen on its own. */

const open = ref(true);
const choosing = ref(false);
const on = shallowRef<readonly string[]>(["needed"]);
// Keep `on` in a cookie of your own, and load the other scripts only after this.
const save = (kinds: readonly string[]) => {
  on.value = kinds;
  open.value = false;
  choosing.value = false;
};
</script>

<template>
  <div v-if="!open" class="flex flex-wrap items-center gap-3 text-small">
    <p role="status">{{ content.saved }}</p>
    <Button size="sm" variant="secondary" v-focus @click="open = true">{{ content.change }}</Button>
  </div>
  <section v-else aria-labelledby="cookie-title" class="w-full max-w-130 rounded-lg border border-line bg-bg p-5 shadow-lg">
    <h2 id="cookie-title" class="text-body font-semibold">{{ content.title }}</h2>
    <p class="mt-1 text-small text-fg-muted">
      {{ content.lead }}
      <Link href="#">{{ content.policy }}</Link>
    </p>
    <ul v-if="choosing" class="mt-4 divide-y divide-line border-y border-line">
      <li v-for="kind in content.kinds" :key="kind.id" class="flex items-center justify-between gap-4 py-3">
        <div>
          <Label :for="`cookie-${kind.id}`">{{ kind.name }}</Label>
          <p :id="`cookie-${kind.id}-text`" class="text-caption text-fg-muted">{{ kind.text }}</p>
        </div>
        <Switch
          :id="`cookie-${kind.id}`"
          :aria-describedby="`cookie-${kind.id}-text`"
          :disabled="kind.id === 'needed'"
          :model-value="on.includes(kind.id)"
          @update:model-value="on = $event ? [...on, kind.id] : on.filter((id) => id !== kind.id)"
        />
      </li>
    </ul>
    <div class="mt-4 flex flex-wrap gap-2">
      <Button size="sm" variant="secondary" @click="save(content.kinds.map((kind) => kind.id))">{{ content.accept }}</Button>
      <Button size="sm" variant="secondary" @click="save(['needed'])">{{ content.reject }}</Button>
      <!-- One button, so it keeps the focus. -->
      <Button
        size="sm"
        :variant="choosing ? undefined : 'ghost'"
        :aria-expanded="choosing ? undefined : false"
        @click="choosing ? save(on) : (choosing = true)"
      >
        {{ choosing ? content.save : content.choose }}
      </Button>
    </div>
  </section>
</template>
