<script setup lang="ts">
import { CheckCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, shallowRef } from "vue";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type Answer, content } from "./approvals-inbox";
import ApprovalsInboxRequest from "./ApprovalsInboxRequest.vue";

/** Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send. */

const answers = shallowRef<Record<string, Answer>>({});
const waiting = computed(() => content.requests.filter((request) => !answers.value[request.id]));
const answered = computed(() => content.requests.filter((request) => answers.value[request.id]));
</script>

<template>
  <div class="w-full max-w-160">
    <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
    <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
    <Tabs default-value="waiting" class="mt-5">
      <TabsList :aria-label="content.views">
        <TabsTrigger value="waiting">
          {{ content.waiting }}
          <Badge class="ml-2">{{ waiting.length }}</Badge>
        </TabsTrigger>
        <TabsTrigger value="answered">
          {{ content.answered }}
          <Badge variant="secondary" class="ml-2">{{ answered.length }}</Badge>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="waiting">
        <ul v-if="waiting.length > 0" role="list" class="flex flex-col gap-6">
          <ApprovalsInboxRequest
            v-for="request in waiting"
            :key="request.id"
            :request="request"
            :answer="answers[request.id]"
            @answer="answers = { ...answers, [request.id]: $event }"
          />
        </ul>
        <div v-else role="status" class="flex flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-12 text-center">
          <CheckCircleStrokeIcon aria-hidden="true" class="size-8 text-success" />
          <p class="text-small font-semibold">{{ content.empty }}</p>
          <p class="text-small text-fg-muted">{{ content.emptyText }}</p>
        </div>
      </TabsContent>
      <TabsContent value="answered">
        <ul v-if="answered.length > 0" role="list" class="flex flex-col gap-6">
          <ApprovalsInboxRequest
            v-for="request in answered"
            :key="request.id"
            :request="request"
            :answer="answers[request.id]"
            @answer="answers = { ...answers, [request.id]: $event }"
          />
        </ul>
        <p v-else class="rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{{ content.none }}</p>
      </TabsContent>
    </Tabs>
  </div>
</template>
