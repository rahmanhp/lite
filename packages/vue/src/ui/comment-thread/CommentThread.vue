<script setup lang="ts">
import { ArrowCounterClockwiseStrokeIcon, CheckCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { fill } from "../input-utils";
import { MentionInput } from "../mention-input";
import { PersonAvatar, type PickablePerson } from "../people-picker";
import type { Reaction } from "../reaction-bar";
import Comment from "./Comment.vue";
import { LABELS, type ThreadComment } from "./comment-thread";

/** A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The first comment and its replies, oldest first. */
  comments: ThreadComment[];
  /** The person who writes, next to the reply field. */
  me?: PickablePerson;
  /** People to mention with @. */
  people?: PickablePerson[];
  /** The part of the page the comment is about, quoted on top. */
  quote?: string;
  resolved?: boolean;
  /** Replies in the middle fold away when there are more than this. */
  maxReplies?: number;
  /** Without it, nobody can reply. `mentioned` has the ids of the people in the text. */
  onReply?: (text: string, mentioned: string[]) => void;
  onEdit?: (id: string, text: string) => void;
  onDelete?: (id: string) => void;
  onReact?: (id: string, reactions: Reaction[]) => void;
  "onUpdate:resolved"?: (resolved: boolean) => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  comments,
  me,
  people = [],
  quote,
  resolved = false,
  maxReplies = 4,
  onReply,
  onEdit,
  onDelete,
  onReact,
  "onUpdate:resolved": onResolvedChange,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const all = ref(false);
const editing = ref<string | null>(null);
const text = ref("");
const mentioned = shallowRef<string[]>([]);
const form = useTemplateRef<HTMLFormElement>("form");
const replies = computed(() => comments.slice(1));
// The newest replies stay: the middle folds away.
const hidden = computed(() => (all.value || replies.value.length <= maxReplies ? 0 : replies.value.length - Math.max(1, maxReplies - 1)));
const known = computed(() => [...people, ...comments.map((comment) => comment.author)]);

const send = () => {
  if (!text.value.trim()) return;
  onReply?.(text.value.trim(), mentioned.value);
  text.value = "";
  mentioned.value = [];
  form.value?.querySelector("textarea")?.focus();
};

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  send();
}

function onMentionInputUpdateModelValue(next: string, ids: string[]) {
  text.value = next;
  mentioned.value = ids;
}

function onMentionInputKeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    send();
  }
}
</script>

<template>
  <section
    data-slot="comment-thread"
    :aria-label="l.thread"
    :class="cn('flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4 text-left', className)"
  >
    <div v-if="quote || resolved || onResolvedChange" class="flex items-start gap-2">
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <blockquote v-if="quote" class="border-l-2 border-warning py-1 pl-3 text-small text-fg-muted">{{ quote }}</blockquote>
        <span v-if="resolved" class="flex h-8 animate-fade-in items-center gap-1.5 text-small font-medium text-success">
          <CheckCircleStrokeIcon aria-hidden="true" class="size-4" />{{ l.resolved }}</span
        >
      </div>
      <Button v-if="onResolvedChange" size="sm" variant="ghost" @click="onResolvedChange(!resolved)" class="text-fg-muted">
        <ArrowCounterClockwiseStrokeIcon v-if="resolved" aria-hidden="true" /><CheckCircleStrokeIcon v-else aria-hidden="true" />{{
          resolved ? l.reopen : l.resolve
        }}</Button
      >
    </div>
    <ul role="list" class="flex flex-col gap-4">
      <Comment
        v-if="comments[0]"
        :key="comments[0].id"
        :comment="comments[0]"
        :people="people"
        :known="known"
        :editing="editing === comments[0].id"
        :on-edit="onEdit"
        :on-delete="onDelete"
        :on-react="onReact"
        :l="l"
        @update:editing="editing = $event ? comments[0].id : null"
      />
      <li v-if="hidden > 0">
        <Button size="sm" variant="ghost" @click="all = true" class="ml-8 text-link">{{
          hidden === 1 ? l.oneMore : fill(l.more, { count: hidden })
        }}</Button>
      </li>
      <Comment
        v-for="comment in replies.slice(hidden)"
        :key="comment.id"
        :comment="comment"
        :people="people"
        :known="known"
        :editing="editing === comment.id"
        :on-edit="onEdit"
        :on-delete="onDelete"
        :on-react="onReact"
        :l="l"
        @update:editing="editing = $event ? comment.id : null"
      />
    </ul>
    <form v-if="onReply && !resolved" ref="form" @submit="onFormSubmit" class="flex gap-2.5 border-t border-line pt-4">
      <PersonAvatar v-if="me" :person="me" class="mt-0.5 size-8 text-caption font-semibold" />
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <MentionInput
          :id="`${id}-reply`"
          :aria-label="l.reply"
          :placeholder="l.placeholder"
          :rows="1"
          :people="people"
          :model-value="text"
          @update:model-value="onMentionInputUpdateModelValue"
          @keydown="onMentionInputKeydown"
        />
        <div v-if="text.trim()" class="flex animate-fade-in justify-end">
          <Button type="submit" size="sm">{{ l.send }}</Button>
        </div>
      </div>
    </form>
  </section>
</template>
