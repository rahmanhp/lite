<script setup lang="ts">
import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-vue";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { IconButton } from "../icon-button";
import { fill } from "../input-utils";
import { PersonAvatar, type PickablePerson } from "../people-picker";
import { type Reaction, ReactionBar } from "../reaction-bar";
import { RenderNode } from "../render-node";
import { LABELS, type ThreadComment, withMentions } from "./comment-thread";
import EditForm from "./EditForm.vue";

const { comment, people, known, editing, onEdit, onDelete, onReact, l } = defineProps<{
  comment: ThreadComment;
  people: PickablePerson[];
  known: PickablePerson[];
  editing: boolean;
  onEdit?: (id: string, text: string) => void;
  onDelete?: (id: string) => void;
  onReact?: (id: string, reactions: Reaction[]) => void;
  l: typeof LABELS;
}>();
const emit = defineEmits<{ "update:editing": [editing: boolean] }>();

function onSave(next: string) {
  emit("update:editing", false);
  if (next !== comment.text) onEdit?.(comment.id, next);
}
</script>

<template>
  <li class="group/comment flex animate-message-in gap-2.5">
    <PersonAvatar :person="comment.author" class="size-8 text-caption font-semibold" />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <div class="flex min-h-7 items-center gap-2">
        <span class="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span class="text-small font-semibold text-fg">{{ comment.author.name }}</span>
          <span class="text-caption text-fg-muted">
            <time :datetime="comment.dateTime">{{ comment.time }}</time>
            <template v-if="comment.edited">{{ ` · ${l.edited}` }}</template>
          </span>
        </span>
        <DropdownMenu v-if="comment.mine && (onEdit || onDelete) && !editing" :modal="false">
          <DropdownMenuTrigger as-child>
            <IconButton size="sm" :aria-label="fill(l.actions, { name: comment.author.name })" class="ml-auto size-7 text-fg-muted">
              <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="min-w-32">
            <DropdownMenuItem v-if="onEdit" @select="emit('update:editing', true)">{{ l.edit }}</DropdownMenuItem>
            <DropdownMenuItem v-if="onDelete" tone="danger" @select="onDelete(comment.id)">{{ l.remove }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <EditForm v-if="editing" :text="comment.text" :people="people" :l="l" @cancel="emit('update:editing', false)" @save="onSave" />
      <p v-else class="text-small wrap-anywhere whitespace-pre-wrap text-fg"><RenderNode :node="withMentions(comment.text, known)" /></p>
      <ReactionBar
        v-if="comment.reactions?.length || onReact"
        :model-value="comment.reactions ?? []"
        :can-add="onReact !== undefined"
        @update:model-value="onReact?.(comment.id, $event)"
        class="mt-1"
      />
    </div>
  </li>
</template>
