<script setup lang="ts">
import { GlobeSimpleStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, shallowRef, watchPostEffect } from "vue";
import { Approval } from "@/components/ui/approval";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Conversation } from "@/components/ui/conversation";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { TaskList } from "@/components/ui/task-list";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Agent workspace",
  views: "View",
  view: { talk: "Work", result: "Result" },
  talk: "Conversation",
  ask: "Make a page for our open day on 16 January.",
  answer: "The page is ready to look at.",
  tasks: [
    { id: "read", title: "Read the notes" },
    { id: "write", title: "Write the page" },
    { id: "check", title: "Check it on a phone" },
    { id: "publish", title: "Put it online" },
  ],
  publish: { title: "Put this page online?", details: "Anyone with the link can see it." },
  online: "The page is online",
  kept: "The page stays private",
  change: "Ask for a change",
  noted: "Changed. Have a look at version 2.",
  page: { title: "Open day page", type: "Web page" },
  versions: [
    { title: "Come and see the studio", date: "16 January, 10:00 to 16:00", text: "Meet the team, try the tools and take a print home." },
    {
      title: "An open day for everyone",
      date: "16 January, 10:00 to 16:00",
      text: "Meet the team, try the tools and take a print home. Children are welcome.",
    },
  ],
};

/** An agent at work: the conversation and its tasks on one side, what it makes on the other. Narrow screens switch between them. */

const view = ref("talk");
const publish = ref<"waiting" | "approved" | "denied">("waiting");
const online = ref(false);
const draft = ref("");
const asked = shallowRef<string[]>([]);
const writing = ref(false);
const version = ref(0);
const versions = ref(1);
const page = computed(() => content.versions[version.value]!);

// The example plays the work. Follow your agent here instead.
watchPostEffect((onCleanup) => {
  if (publish.value !== "approved" || online.value) return;
  const timer = setTimeout(() => (online.value = true), 1500);
  onCleanup(() => clearTimeout(timer));
});
watchPostEffect((onCleanup) => {
  if (!writing.value) return;
  const timer = setTimeout(() => {
    writing.value = false;
    versions.value = 2;
    version.value = 1;
  }, 1500);
  onCleanup(() => clearTimeout(timer));
});

function onPromptInputSend() {
  asked.value = [...asked.value, draft.value.trim()];
  draft.value = "";
  writing.value = true;
}
</script>

<template>
  <section :aria-label="content.title" class="w-full @container">
    <ToggleGroup
      type="single"
      size="sm"
      class="mb-3 @min-[38rem]:hidden"
      :aria-label="content.views"
      :model-value="view"
      @update:model-value="$event && (view = $event)"
    >
      <ToggleGroupItem v-for="[value, label] in Object.entries(content.view)" :key="value" :value="value">{{ label }}</ToggleGroupItem>
    </ToggleGroup>
    <div class="flex h-150 gap-3">
      <div
        :class="
          cn(
            'min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg @min-[38rem]:flex @min-[38rem]:w-72 @min-[38rem]:shrink-0 @md:w-88',
            view === 'talk' ? 'flex w-full' : 'hidden',
          )
        "
      >
        <Conversation :aria-label="content.talk" class="flex-1">
          <Message from="user">{{ content.ask }}</Message>
          <TaskList
            class="shrink-0"
            :tasks="
              content.tasks.map((task, i) => ({
                ...task,
                status:
                  i < 3 ? 'done' : online ? 'done' : publish === 'approved' ? 'running' : publish === 'denied' ? 'skipped' : 'waiting',
              }))
            "
          />
          <Message>{{ content.answer }}</Message>
          <Approval
            class="shrink-0"
            :title="content.publish.title"
            :details="content.publish.details"
            :allow-always="false"
            :status="publish"
            :result="publish === 'denied' ? content.kept : online ? content.online : undefined"
            @allow="publish = 'approved'"
            @deny="publish = 'denied'"
          />
          <Message v-for="(text, i) in asked" :key="i" from="user">{{ text }}</Message>
          <Message v-if="asked.length > 0 && !writing">{{ content.noted }}</Message>
        </Conversation>
        <div class="p-3 pt-0">
          <PromptInput
            v-model="draft"
            :status="writing ? 'writing' : 'ready'"
            :labels="{ placeholder: content.change }"
            @stop="writing = false"
            @send="onPromptInputSend"
          />
        </div>
      </div>
      <div :class="cn('min-w-0 flex-1 @min-[38rem]:block', view === 'result' ? 'block' : 'hidden')">
        <ArtifactPanel
          v-model:version="version"
          :title="content.page.title"
          :type="content.page.type"
          :status="writing ? 'writing' : 'ready'"
          :versions="versions"
          :code="`<main>\n  <p>${page.date}</p>\n  <h1>${page.title}</h1>\n  <p>${page.text}</p>\n</main>`"
        >
          <template #icon><GlobeSimpleStrokeIcon /></template>
          <template #preview>
            <div class="flex min-h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <p class="rounded-full bg-primary-subtle px-3 py-1 text-caption font-medium text-link">{{ page.date }}</p>
              <p class="text-h3 font-semibold text-balance">{{ page.title }}</p>
              <p class="max-w-80 text-small text-fg-muted">{{ page.text }}</p>
            </div>
          </template>
        </ArtifactPanel>
      </div>
    </div>
  </section>
</template>
