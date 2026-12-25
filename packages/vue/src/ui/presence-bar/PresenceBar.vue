<script setup lang="ts">
import { type ButtonHTMLAttributes, computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";
import { Button } from "../button";
import { fill } from "../input-utils";
import { initialsOf } from "../people-picker";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { colorOf, LABELS, type PresentPerson } from "./presence-bar";

/** Who has the same page open. Press the pictures for the names, and to follow someone. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  people: PresentPerson[];
  /** Pictures shown; the rest is a number. */
  max?: number;
  /** The person whose view is followed, by id. */
  following?: string | null;
  /** Adds a Follow button for each person in the list. */
  onFollow?: (id: string | null) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, people, max = 4, following = null, onFollow, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const shown = computed(() => people.slice(0, people.length > max ? max - 1 : max));
const rest = computed(() => people.length - shown.value.length);
const here = computed(() => (people.length === 1 ? l.value.oneHere : fill(l.value.here, { count: people.length })));
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <button
        type="button"
        data-slot="presence-bar"
        :class="
          cn(
            'relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-1.5 transition-colors hover:bg-muted',
            className,
          )
        "
        v-bind="$attrs"
      >
        <span class="sr-only">{{ here }}</span>
        <template v-for="(person, i) in shown" :key="person.id">
          <span
            :style="{ boxShadow: `0 0 0 2px ${colorOf(person, i)}` }"
            :class="
              cn(
                'relative flex size-7 animate-spring-in rounded-full bg-bg',
                person.id === following && 'outline-2 outline-offset-3 outline-link',
                undefined,
              )
            "
          >
            <Avatar
              aria-hidden="true"
              :class="
                cn(
                  'size-7 border-2 border-bg text-caption-sm font-semibold',
                  person.state === 'idle' && 'grayscale *:bg-muted *:text-fg-muted',
                )
              "
            >
              <AvatarImage v-if="person.src" :src="person.src" alt="" />
              <AvatarFallback>{{ initialsOf(person.name) }}</AvatarFallback>
            </Avatar>
          </span>
        </template>
        <span
          v-if="rest > 0"
          aria-hidden="true"
          class="flex h-7 min-w-7 items-center justify-center rounded-full bg-muted px-1.5 text-caption font-semibold text-fg-muted tabular-nums"
          >+{{ rest }}</span
        >
      </button>
    </PopoverTrigger>
    <PopoverContent align="end" :aria-label="here" :collision-padding="8" class="w-72 gap-1 p-2">
      <p class="px-2 py-1 text-caption font-medium text-fg-muted">{{ here }}</p>
      <ul role="list" class="flex max-h-72 flex-col overflow-y-auto">
        <li v-for="(person, i) in people" :key="person.id" class="flex min-h-12 items-center gap-3 rounded-md px-2">
          <span
            :style="{ boxShadow: `0 0 0 2px ${colorOf(person, i)}` }"
            :class="
              cn(
                'relative flex size-7 animate-spring-in rounded-full bg-bg',
                person.id === following && 'outline-2 outline-offset-3 outline-link',
                'shrink-0',
              )
            "
          >
            <Avatar
              aria-hidden="true"
              :class="
                cn(
                  'size-7 border-2 border-bg text-caption-sm font-semibold',
                  person.state === 'idle' && 'grayscale *:bg-muted *:text-fg-muted',
                )
              "
            >
              <AvatarImage v-if="person.src" :src="person.src" alt="" />
              <AvatarFallback>{{ initialsOf(person.name) }}</AvatarFallback>
            </Avatar>
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-medium text-fg"
              >{{ person.name }}<span v-if="person.you" class="font-regular text-fg-muted"> ({{ l.you }})</span>
            </span>
            <span class="truncate text-caption text-fg-muted">{{
              [person.state === "idle" ? l.idle : l.active, person.detail].filter(Boolean).join(" · ")
            }}</span>
          </span>
          <Button
            v-if="onFollow && !person.you"
            size="sm"
            :variant="person.id === following ? 'secondary' : 'ghost'"
            :aria-label="`${person.id === following ? l.following : l.follow}: ${person.name}`"
            @click="onFollow(person.id === following ? null : person.id)"
            >{{ person.id === following ? l.following : l.follow }}</Button
          >
        </li>
      </ul>
    </PopoverContent>
  </Popover>
</template>
