<script setup lang="ts">
import { Approval } from "@/components/ui/approval";
import { ContextMeter } from "@/components/ui/context-meter";
import { Message } from "@/components/ui/message";
import { Reasoning } from "@/components/ui/reasoning";
import { SourceList, SourceMark, Sources } from "@/components/ui/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { ToolCall } from "@/components/ui/tool-call";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { chatDemo as c } from "@/content/chat-demo";
import { preview as copy } from "@/content/preview";
import ApprovalDemo from "./ApprovalDemo.vue";
import AttachmentDemo from "./AttachmentDemo.vue";
import BranchSwitcherDemo from "./BranchSwitcherDemo.vue";
import ClarifyingQuestionDemo from "./ClarifyingQuestionDemo.vue";
import ConversationDemo from "./ConversationDemo.vue";
import ConversationListDemo from "./ConversationListDemo.vue";
import MessageActionsDemo from "./MessageActionsDemo.vue";
import ModelPickerDemo from "./ModelPickerDemo.vue";
import PreviewRow from "./PreviewRow.vue";
import PreviewSection from "./PreviewSection.vue";
import PromptInputDemo from "./PromptInputDemo.vue";
import ToolCallRetryDemo from "./ToolCallRetryDemo.vue";

const s = copy.sections;

const TOTAL = 200_000;

const LEVELS = { low: 64_000, high: 170_000, full: TOTAL } as const;

const sources = s.sources.items.map((title) => ({ title, address: s.sources.address }));

const WIDE = "w-120 max-w-full";

/** AI chat: the 16 components of the first wave of new components. */
</script>

<template>
  <PreviewSection id="prompt-input" :title="s.promptInput.title">
    <PreviewRow :label="s.promptInput.states.empty">
      <div :class="WIDE">
        <PromptInputDemo />
      </div>
    </PreviewRow>
    <PreviewRow :label="s.promptInput.states.files">
      <div :class="WIDE">
        <PromptInputDemo :value="c.prompt" :files="[{ file: 'brief' }, { file: 'photo', status: 'uploading' }]" />
      </div>
    </PreviewRow>
    <PreviewRow :label="s.promptInput.states.writing">
      <div :class="WIDE">
        <PromptInputDemo writing />
      </div>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="message" :title="s.message.title">
    <PreviewRow :label="s.message.states.user">
      <Message from="user" :class="WIDE">{{ c.question }}</Message>
    </PreviewRow>
    <PreviewRow :label="s.message.states.assistant">
      <Message :class="WIDE">
        <template #actions><MessageActionsDemo /></template>
        <template #default>{{ c.reply }}</template>
      </Message>
    </PreviewRow>
    <PreviewRow :label="s.message.states.writing">
      <Message :class="WIDE" status="writing">{{ c.replyStart }}</Message>
    </PreviewRow>
    <PreviewRow :label="s.message.states.error">
      <Message :class="WIDE" status="error" :error="c.replyError" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="conversation" :title="s.conversation.title">
    <ConversationDemo />
    <ConversationDemo empty />
  </PreviewSection>
  <PreviewSection id="conversation-list" :title="s.conversationList.title">
    <PreviewRow :label="s.conversationList.states.default">
      <ConversationListDemo />
    </PreviewRow>
    <PreviewRow :label="s.conversationList.states.empty">
      <ConversationListDemo empty />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="message-actions" :title="s.messageActions.title">
    <PreviewRow :label="s.messageActions.states.default">
      <MessageActionsDemo />
    </PreviewRow>
    <PreviewRow :label="s.messageActions.states.good">
      <MessageActionsDemo rating="good" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="branch-switcher" :title="s.branchSwitcher.title">
    <PreviewRow :label="s.branchSwitcher.states.default">
      <BranchSwitcherDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="typing-indicator" :title="s.typingIndicator.title">
    <PreviewRow :label="s.typingIndicator.styles.dots">
      <TypingIndicator />
    </PreviewRow>
    <PreviewRow :label="s.typingIndicator.styles.label">
      <TypingIndicator :label="c.thinking" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="suggestions" :title="s.suggestions.title">
    <PreviewRow v-for="layout in ['row', 'list'] as const" :key="layout" :label="s.suggestions.layouts[layout]">
      <Suggestions :layout="layout" :aria-label="`${s.suggestions.title} (${s.suggestions.layouts[layout]})`" :class="WIDE">
        <Suggestion v-for="text in c.suggestions" :key="text">{{ text }}</Suggestion>
      </Suggestions>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="reasoning" :title="s.reasoning.title">
    <PreviewRow :label="s.reasoning.states.thinking">
      <Reasoning status="thinking" :class="WIDE" />
    </PreviewRow>
    <PreviewRow :label="s.reasoning.states.done">
      <Reasoning :seconds="8" :class="WIDE">
        <p v-for="step in s.reasoning.steps" :key="step">{{ step }}</p>
      </Reasoning>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="tool-call" :title="s.toolCall.title">
    <PreviewRow :label="s.toolCall.states.running">
      <ToolCall :name="c.tool.name" status="running" :details="c.tool.running" :class="WIDE" />
    </PreviewRow>
    <PreviewRow :label="s.toolCall.states.done">
      <ToolCall :name="c.tool.name" status="done" :details="c.tool.done" :input="c.tool.input" :output="c.tool.output" :class="WIDE" />
    </PreviewRow>
    <PreviewRow :label="s.toolCall.states.error">
      <div :class="WIDE">
        <ToolCallRetryDemo />
      </div>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="approval" :title="s.approval.title">
    <PreviewRow :label="s.approval.states.waiting">
      <div :class="WIDE">
        <ApprovalDemo />
      </div>
    </PreviewRow>
    <PreviewRow :label="s.approval.states.denied">
      <Approval :title="c.approval.title" status="denied" :result="c.approval.denied" :class="WIDE" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="clarifying-question" :title="s.clarifyingQuestion.title">
    <PreviewRow :label="s.clarifyingQuestion.types.one">
      <div :class="WIDE">
        <ClarifyingQuestionDemo />
      </div>
    </PreviewRow>
    <PreviewRow :label="s.clarifyingQuestion.types.several">
      <div :class="WIDE">
        <ClarifyingQuestionDemo multiple />
      </div>
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="sources" :title="s.sources.title">
    <PreviewRow :label="s.sources.types.inline">
      <p class="text-small text-fg">
        {{ s.sources.text }}
        <SourceMark :source="sources[0]" />
      </p>
    </PreviewRow>
    <PreviewRow :label="s.sources.types.summary">
      <Sources :items="sources" />
    </PreviewRow>
    <PreviewRow :label="s.sources.types.list">
      <SourceList :items="sources" class="w-100 max-w-full" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="attachment" :title="s.attachment.title">
    <PreviewRow :label="s.attachment.states.default">
      <AttachmentDemo />
      <AttachmentDemo file="photo" />
    </PreviewRow>
    <PreviewRow :label="s.attachment.states.uploading">
      <AttachmentDemo status="uploading" />
    </PreviewRow>
    <PreviewRow :label="s.attachment.states.error">
      <AttachmentDemo status="error" />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="model-picker" :title="s.modelPicker.title">
    <PreviewRow :label="s.modelPicker.states.closed">
      <ModelPickerDemo />
    </PreviewRow>
  </PreviewSection>
  <PreviewSection id="context-meter" :title="s.contextMeter.title">
    <PreviewRow v-for="level in ['low', 'high', 'full'] as const" :key="level" :label="s.contextMeter.levels[level]">
      <ContextMeter :used="LEVELS[level]" :total="TOTAL" />
      <ContextMeter variant="bar" :used="LEVELS[level]" :total="TOTAL" class="w-55" />
    </PreviewRow>
  </PreviewSection>
</template>
