import {
  ApprovalDemo,
  AttachmentDemo,
  BranchSwitcherDemo,
  ClarifyingQuestionDemo,
  ConversationDemo,
  ConversationListDemo,
  MessageActionsDemo,
  ModelPickerDemo,
  PromptInputDemo,
  ToolCallRetryDemo,
} from "@/components/docs/live-chat";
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
import { PreviewRow, PreviewSection } from "./preview-ui";

const s = copy.sections;
const TOTAL = 200_000;
const LEVELS = { low: 64_000, high: 170_000, full: TOTAL } as const;
const sources = s.sources.items.map((title) => ({ title, address: s.sources.address }));
const WIDE = "w-120 max-w-full";

/** AI chat: the 16 components of the first wave of new components. */
export function ChatPreview() {
  return (
    <>
      <PreviewSection id="prompt-input" title={s.promptInput.title}>
        <PreviewRow label={s.promptInput.states.empty}>
          <div className={WIDE}>
            <PromptInputDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={s.promptInput.states.files}>
          <div className={WIDE}>
            <PromptInputDemo value={c.prompt} files={[{ file: "brief" }, { file: "photo", status: "uploading" }]} />
          </div>
        </PreviewRow>
        <PreviewRow label={s.promptInput.states.writing}>
          <div className={WIDE}>
            <PromptInputDemo writing />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="message" title={s.message.title}>
        <PreviewRow label={s.message.states.user}>
          <Message from="user" className={WIDE}>
            {c.question}
          </Message>
        </PreviewRow>
        <PreviewRow label={s.message.states.assistant}>
          <Message className={WIDE} actions={<MessageActionsDemo />}>
            {c.reply}
          </Message>
        </PreviewRow>
        <PreviewRow label={s.message.states.writing}>
          <Message className={WIDE} status="writing">
            {c.replyStart}
          </Message>
        </PreviewRow>
        <PreviewRow label={s.message.states.error}>
          <Message className={WIDE} status="error" error={c.replyError} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="conversation" title={s.conversation.title}>
        <ConversationDemo />
        <ConversationDemo empty />
      </PreviewSection>
      <PreviewSection id="conversation-list" title={s.conversationList.title}>
        <PreviewRow label={s.conversationList.states.default}>
          <ConversationListDemo />
        </PreviewRow>
        <PreviewRow label={s.conversationList.states.empty}>
          <ConversationListDemo empty />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="message-actions" title={s.messageActions.title}>
        <PreviewRow label={s.messageActions.states.default}>
          <MessageActionsDemo />
        </PreviewRow>
        <PreviewRow label={s.messageActions.states.good}>
          <MessageActionsDemo rating="good" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="branch-switcher" title={s.branchSwitcher.title}>
        <PreviewRow label={s.branchSwitcher.states.default}>
          <BranchSwitcherDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="typing-indicator" title={s.typingIndicator.title}>
        <PreviewRow label={s.typingIndicator.styles.dots}>
          <TypingIndicator />
        </PreviewRow>
        <PreviewRow label={s.typingIndicator.styles.label}>
          <TypingIndicator label={c.thinking} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="suggestions" title={s.suggestions.title}>
        {(["row", "list"] as const).map((layout) => (
          <PreviewRow key={layout} label={s.suggestions.layouts[layout]}>
            <Suggestions layout={layout} aria-label={`${s.suggestions.title} (${s.suggestions.layouts[layout]})`} className={WIDE}>
              {c.suggestions.map((text) => (
                <Suggestion key={text}>{text}</Suggestion>
              ))}
            </Suggestions>
          </PreviewRow>
        ))}
      </PreviewSection>
      <PreviewSection id="reasoning" title={s.reasoning.title}>
        <PreviewRow label={s.reasoning.states.thinking}>
          <Reasoning status="thinking" className={WIDE} />
        </PreviewRow>
        <PreviewRow label={s.reasoning.states.done}>
          <Reasoning seconds={8} className={WIDE}>
            {s.reasoning.steps.map((step) => (
              <p key={step}>{step}</p>
            ))}
          </Reasoning>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="tool-call" title={s.toolCall.title}>
        <PreviewRow label={s.toolCall.states.running}>
          <ToolCall name={c.tool.name} status="running" details={c.tool.running} className={WIDE} />
        </PreviewRow>
        <PreviewRow label={s.toolCall.states.done}>
          <ToolCall name={c.tool.name} status="done" details={c.tool.done} input={c.tool.input} output={c.tool.output} className={WIDE} />
        </PreviewRow>
        <PreviewRow label={s.toolCall.states.error}>
          <div className={WIDE}>
            <ToolCallRetryDemo />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="approval" title={s.approval.title}>
        <PreviewRow label={s.approval.states.waiting}>
          <div className={WIDE}>
            <ApprovalDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={s.approval.states.denied}>
          <Approval title={c.approval.title} status="denied" result={c.approval.denied} className={WIDE} />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="clarifying-question" title={s.clarifyingQuestion.title}>
        <PreviewRow label={s.clarifyingQuestion.types.one}>
          <div className={WIDE}>
            <ClarifyingQuestionDemo />
          </div>
        </PreviewRow>
        <PreviewRow label={s.clarifyingQuestion.types.several}>
          <div className={WIDE}>
            <ClarifyingQuestionDemo multiple />
          </div>
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="sources" title={s.sources.title}>
        <PreviewRow label={s.sources.types.inline}>
          <p className="text-small text-fg">
            {s.sources.text} <SourceMark source={sources[0]} />
          </p>
        </PreviewRow>
        <PreviewRow label={s.sources.types.summary}>
          <Sources items={sources} />
        </PreviewRow>
        <PreviewRow label={s.sources.types.list}>
          <SourceList items={sources} className="w-100 max-w-full" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="attachment" title={s.attachment.title}>
        <PreviewRow label={s.attachment.states.default}>
          <AttachmentDemo />
          <AttachmentDemo file="photo" />
        </PreviewRow>
        <PreviewRow label={s.attachment.states.uploading}>
          <AttachmentDemo status="uploading" />
        </PreviewRow>
        <PreviewRow label={s.attachment.states.error}>
          <AttachmentDemo status="error" />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="model-picker" title={s.modelPicker.title}>
        <PreviewRow label={s.modelPicker.states.closed}>
          <ModelPickerDemo />
        </PreviewRow>
      </PreviewSection>
      <PreviewSection id="context-meter" title={s.contextMeter.title}>
        {(["low", "high", "full"] as const).map((level) => (
          <PreviewRow key={level} label={s.contextMeter.levels[level]}>
            <ContextMeter used={LEVELS[level]} total={TOTAL} />
            <ContextMeter variant="bar" used={LEVELS[level]} total={TOTAL} className="w-55" />
          </PreviewRow>
        ))}
      </PreviewSection>
    </>
  );
}
