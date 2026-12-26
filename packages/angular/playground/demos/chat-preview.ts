import { Component } from "@angular/core";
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
import { ApprovalDemo } from "./approval-demo";
import { AttachmentDemo } from "./attachment-demo";
import { BranchSwitcherDemo } from "./branch-switcher-demo";
import { ClarifyingQuestionDemo } from "./clarifying-question-demo";
import { ConversationDemo } from "./conversation-demo";
import { ConversationListDemo } from "./conversation-list-demo";
import { MessageActionsDemo } from "./message-actions-demo";
import { ModelPickerDemo } from "./model-picker-demo";
import { PreviewRow } from "./preview-row";
import { PreviewSection } from "./preview-section";
import { PromptInputDemo } from "./prompt-input-demo";
import { ToolCallRetryDemo } from "./tool-call-retry-demo";

const s = copy.sections;

const TOTAL = 200_000;

const LEVELS = { low: 64_000, high: 170_000, full: TOTAL } as const;

const sources = s.sources.items.map((title) => ({ title, address: s.sources.address }));

const WIDE = "w-120 max-w-full";

@Component({
  selector: "app-chat-preview",
  imports: [
    Approval,
    ApprovalDemo,
    AttachmentDemo,
    BranchSwitcherDemo,
    ClarifyingQuestionDemo,
    ContextMeter,
    ConversationDemo,
    ConversationListDemo,
    Message,
    MessageActionsDemo,
    ModelPickerDemo,
    PreviewRow,
    PreviewSection,
    PromptInputDemo,
    Reasoning,
    SourceList,
    SourceMark,
    Sources,
    Suggestion,
    Suggestions,
    ToolCall,
    ToolCallRetryDemo,
    TypingIndicator,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="prompt-input" [title]="s.promptInput.title">
      <app-preview-row [label]="s.promptInput.states.empty">
        <div [class]="WIDE">
          <app-prompt-input-demo></app-prompt-input-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.promptInput.states.files">
        <div [class]="WIDE">
          <app-prompt-input-demo
            [value]="c.prompt"
            [files]="[{ file: 'brief' }, { file: 'photo', status: 'uploading' }]"
          ></app-prompt-input-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.promptInput.states.writing">
        <div [class]="WIDE">
          <app-prompt-input-demo writing></app-prompt-input-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="message" [title]="s.message.title">
      <app-preview-row [label]="s.message.states.user">
        <div liteMessage from="user" [class]="WIDE">{{ c.question }}</div>
      </app-preview-row>
      <app-preview-row [label]="s.message.states.assistant">
        <div liteMessage [class]="WIDE" [actions]="actionsContent">
          <ng-template #actionsContent> <app-message-actions-demo></app-message-actions-demo> </ng-template>{{ c.reply }}
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.message.states.writing">
        <div liteMessage [class]="WIDE" status="writing">{{ c.replyStart }}</div>
      </app-preview-row>
      <app-preview-row [label]="s.message.states.error">
        <div liteMessage [class]="WIDE" status="error" [error]="c.replyError"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="conversation" [title]="s.conversation.title">
      <app-conversation-demo></app-conversation-demo>
      <app-conversation-demo empty></app-conversation-demo>
    </app-preview-section>
    <app-preview-section id="conversation-list" [title]="s.conversationList.title">
      <app-preview-row [label]="s.conversationList.states.default">
        <app-conversation-list-demo></app-conversation-list-demo>
      </app-preview-row>
      <app-preview-row [label]="s.conversationList.states.empty">
        <app-conversation-list-demo empty></app-conversation-list-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="message-actions" [title]="s.messageActions.title">
      <app-preview-row [label]="s.messageActions.states.default">
        <app-message-actions-demo></app-message-actions-demo>
      </app-preview-row>
      <app-preview-row [label]="s.messageActions.states.good">
        <app-message-actions-demo rating="good"></app-message-actions-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="branch-switcher" [title]="s.branchSwitcher.title">
      <app-preview-row [label]="s.branchSwitcher.states.default">
        <app-branch-switcher-demo></app-branch-switcher-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="typing-indicator" [title]="s.typingIndicator.title">
      <app-preview-row [label]="s.typingIndicator.styles.dots">
        <div liteTypingIndicator></div>
      </app-preview-row>
      <app-preview-row [label]="s.typingIndicator.styles.label">
        <div liteTypingIndicator [label]="c.thinking"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="suggestions" [title]="s.suggestions.title">
      @for (layout of ["row", "list"]; track layout) {
        <app-preview-row [label]="s.suggestions.layouts[layout]">
          <ul
            liteSuggestions
            [layout]="layout"
            [aria-label]="s.suggestions.title + ' (' + s.suggestions.layouts[layout] + ')'"
            [class]="WIDE"
          >
            @for (text of c.suggestions; track text) {
              <li liteSuggestion>{{ text }}</li>
            }
          </ul>
        </app-preview-row>
      }
    </app-preview-section>
    <app-preview-section id="reasoning" [title]="s.reasoning.title">
      <app-preview-row [label]="s.reasoning.states.thinking">
        <div liteReasoning status="thinking" [class]="WIDE"></div>
      </app-preview-row>
      <app-preview-row [label]="s.reasoning.states.done">
        <div liteReasoning [seconds]="8" [class]="WIDE">
          @for (step of s.reasoning.steps; track step) {
            <p>{{ step }}</p>
          }
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="tool-call" [title]="s.toolCall.title">
      <app-preview-row [label]="s.toolCall.states.running">
        <div liteToolCall [name]="c.tool.name" status="running" [details]="c.tool.running" [class]="WIDE"></div>
      </app-preview-row>
      <app-preview-row [label]="s.toolCall.states.done">
        <div
          liteToolCall
          [name]="c.tool.name"
          status="done"
          [details]="c.tool.done"
          [input]="c.tool.input"
          [output]="c.tool.output"
          [class]="WIDE"
        ></div>
      </app-preview-row>
      <app-preview-row [label]="s.toolCall.states.error">
        <div [class]="WIDE">
          <app-tool-call-retry-demo></app-tool-call-retry-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="approval" [title]="s.approval.title">
      <app-preview-row [label]="s.approval.states.waiting">
        <div [class]="WIDE">
          <app-approval-demo></app-approval-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.approval.states.denied">
        <div liteApproval [title]="c.approval.title" status="denied" [result]="c.approval.denied" [class]="WIDE"></div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="clarifying-question" [title]="s.clarifyingQuestion.title">
      <app-preview-row [label]="s.clarifyingQuestion.types.one">
        <div [class]="WIDE">
          <app-clarifying-question-demo></app-clarifying-question-demo>
        </div>
      </app-preview-row>
      <app-preview-row [label]="s.clarifyingQuestion.types.several">
        <div [class]="WIDE">
          <app-clarifying-question-demo multiple></app-clarifying-question-demo>
        </div>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="sources" [title]="s.sources.title">
      <app-preview-row [label]="s.sources.types.inline">
        <p class="text-small text-fg">{{ s.sources.text }}&ngsp;<button liteSourceMark [source]="sources[0]"></button></p>
      </app-preview-row>
      <app-preview-row [label]="s.sources.types.summary">
        <button liteSources [items]="sources"></button>
      </app-preview-row>
      <app-preview-row [label]="s.sources.types.list">
        <ol liteSourceList [items]="sources" class="w-100 max-w-full"></ol>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="attachment" [title]="s.attachment.title">
      <app-preview-row [label]="s.attachment.states.default">
        <app-attachment-demo></app-attachment-demo>
        <app-attachment-demo file="photo"></app-attachment-demo>
      </app-preview-row>
      <app-preview-row [label]="s.attachment.states.uploading">
        <app-attachment-demo status="uploading"></app-attachment-demo>
      </app-preview-row>
      <app-preview-row [label]="s.attachment.states.error">
        <app-attachment-demo status="error"></app-attachment-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="model-picker" [title]="s.modelPicker.title">
      <app-preview-row [label]="s.modelPicker.states.closed">
        <app-model-picker-demo></app-model-picker-demo>
      </app-preview-row>
    </app-preview-section>
    <app-preview-section id="context-meter" [title]="s.contextMeter.title">
      @for (level of ["low", "high", "full"]; track level) {
        <app-preview-row [label]="s.contextMeter.levels[level]">
          <div liteContextMeter [used]="LEVELS[level]" [total]="TOTAL"></div>
          <div liteContextMeter variant="bar" [used]="LEVELS[level]" [total]="TOTAL" class="w-55"></div>
        </app-preview-row>
      }
    </app-preview-section>
  `,
})
export class ChatPreview {
  protected readonly s = s;
  protected readonly WIDE = WIDE;
  protected readonly c = c;
  protected readonly sources = sources;
  protected readonly LEVELS = LEVELS;
  protected readonly TOTAL = TOTAL;
}
