import { Component } from "@angular/core";
import { Checkpoint } from "@/components/ui/checkpoint";
import { agentDemo as c } from "@/content/agent-demo";
import { AgentCardDemo } from "./agent-card-demo";
import { ArtifactPanelDemo } from "./artifact-panel-demo";
import { CheckpointDemo } from "./checkpoint-demo";
import { DiffViewerDemo } from "./diff-viewer-demo";
import { Example } from "./example";
import { ImageGenerationDemo } from "./image-generation-demo";
import { PlanDemo } from "./plan-demo";
import { PreviewSection } from "./preview-section";
import { QueueDemo } from "./queue-demo";
import { RunTimelineDemo } from "./run-timeline-demo";
import { StackTraceDemo } from "./stack-trace-demo";
import { SubagentTreeDemo } from "./subagent-tree-demo";
import { TaskListDemo } from "./task-list-demo";
import { TerminalDemo } from "./terminal-demo";
import { TestResultsDemo } from "./test-results-demo";
import { TranscriptDemo } from "./transcript-demo";
import { VoiceInputDemo } from "./voice-input-demo";
import { VoiceOrbDemo } from "./voice-orb-demo";
import { WebPreviewDemo } from "./web-preview-demo";
import { WorkflowCanvasDemo } from "./workflow-canvas-demo";
import { s } from "./shared";

/** AI agents and media: the 18 components of the second wave of new components. */
@Component({
  selector: "app-agents-preview",
  imports: [
    AgentCardDemo,
    ArtifactPanelDemo,
    Checkpoint,
    CheckpointDemo,
    DiffViewerDemo,
    Example,
    ImageGenerationDemo,
    PlanDemo,
    PreviewSection,
    QueueDemo,
    RunTimelineDemo,
    StackTraceDemo,
    SubagentTreeDemo,
    TaskListDemo,
    TerminalDemo,
    TestResultsDemo,
    TranscriptDemo,
    VoiceInputDemo,
    VoiceOrbDemo,
    WebPreviewDemo,
    WorkflowCanvasDemo,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="plan" [title]="s.plan.title">
      <app-example [label]="s.plan.states.ready">
        <app-plan-demo></app-plan-demo>
      </app-example>
      <app-example [label]="s.plan.states.writing">
        <app-plan-demo writing></app-plan-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="task-list" [title]="s.taskList.title">
      <app-example [label]="s.taskList.states.running">
        <app-task-list-demo></app-task-list-demo>
      </app-example>
      <app-example [label]="s.taskList.states.error">
        <app-task-list-demo error></app-task-list-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="checkpoint" [title]="s.checkpoint.title">
      <app-example [label]="s.checkpoint.states.default">
        <app-checkpoint-demo></app-checkpoint-demo>
      </app-example>
      <app-example [label]="s.checkpoint.states.restored">
        <div liteCheckpoint [title]="c.checkpoint.title" [details]="c.checkpoint.details" restored class="max-w-140"></div>
      </app-example>
    </app-preview-section>
    <app-preview-section id="queue" [title]="s.queue.title">
      <app-example [label]="s.queue.states.default">
        <app-queue-demo></app-queue-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="agent-card" [title]="s.agentCard.title">
      <app-example [label]="s.agentCard.states.running">
        <app-agent-card-demo></app-agent-card-demo>
      </app-example>
      <app-example [label]="s.agentCard.states.waiting">
        <app-agent-card-demo waiting></app-agent-card-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="subagent-tree" [title]="s.subagentTree.title">
      <app-example [label]="s.subagentTree.states.default">
        <app-subagent-tree-demo></app-subagent-tree-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="run-timeline" [title]="s.runTimeline.title">
      <app-example [label]="s.runTimeline.states.done">
        <app-run-timeline-demo></app-run-timeline-demo>
      </app-example>
      <app-example [label]="s.runTimeline.states.live">
        <app-run-timeline-demo live></app-run-timeline-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="artifact-panel" [title]="s.artifactPanel.title">
      <app-example [label]="s.artifactPanel.states.default">
        <app-artifact-panel-demo></app-artifact-panel-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="diff-viewer" [title]="s.diffViewer.title">
      <app-example [label]="s.diffViewer.states.unified">
        <app-diff-viewer-demo></app-diff-viewer-demo>
      </app-example>
      <app-example [label]="s.diffViewer.states.split">
        <app-diff-viewer-demo split></app-diff-viewer-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="terminal" [title]="s.terminal.title">
      <app-example [label]="s.terminal.states.done">
        <app-terminal-demo></app-terminal-demo>
      </app-example>
      <app-example [label]="s.terminal.states.failed">
        <app-terminal-demo failed></app-terminal-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="stack-trace" [title]="s.stackTrace.title">
      <app-example [label]="s.stackTrace.states.default">
        <app-stack-trace-demo></app-stack-trace-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="test-results" [title]="s.testResults.title">
      <app-example [label]="s.testResults.states.failed">
        <app-test-results-demo></app-test-results-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="web-preview" [title]="s.webPreview.title">
      <app-example [label]="s.webPreview.states.ready">
        <app-web-preview-demo></app-web-preview-demo>
      </app-example>
      <app-example [label]="s.webPreview.states.error">
        <app-web-preview-demo error></app-web-preview-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="voice-input" [title]="s.voiceInput.title">
      <app-example [label]="s.voiceInput.states.idle">
        <app-voice-input-demo></app-voice-input-demo>
      </app-example>
      <app-example [label]="s.voiceInput.states.listening">
        <app-voice-input-demo status="listening"></app-voice-input-demo>
      </app-example>
      <app-example [label]="s.voiceInput.states.processing">
        <app-voice-input-demo status="processing"></app-voice-input-demo>
      </app-example>
      <app-example [label]="s.voiceInput.states.error">
        <app-voice-input-demo status="error"></app-voice-input-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="voice-orb" [title]="s.voiceOrb.title">
      <app-example [label]="s.voiceOrb.states.idle">
        <app-voice-orb-demo></app-voice-orb-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="transcript" [title]="s.transcript.title">
      <app-example [label]="s.transcript.states.recording">
        <app-transcript-demo></app-transcript-demo>
      </app-example>
      <app-example [label]="s.transcript.states.live">
        <app-transcript-demo live></app-transcript-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="image-generation" [title]="s.imageGeneration.title">
      <app-example [label]="s.imageGeneration.states.done">
        <app-image-generation-demo></app-image-generation-demo>
      </app-example>
      <app-example [label]="s.imageGeneration.states.creating">
        <app-image-generation-demo state="creating"></app-image-generation-demo>
      </app-example>
      <app-example [label]="s.imageGeneration.states.error">
        <app-image-generation-demo state="error"></app-image-generation-demo>
      </app-example>
    </app-preview-section>
    <app-preview-section id="workflow-canvas" [title]="s.workflowCanvas.title">
      <app-example [label]="s.workflowCanvas.states.right">
        <app-workflow-canvas-demo></app-workflow-canvas-demo>
      </app-example>
      <app-example [label]="s.workflowCanvas.states.down">
        <app-workflow-canvas-demo down></app-workflow-canvas-demo>
      </app-example>
    </app-preview-section>
  `,
})
export class AgentsPreview {
  protected readonly s = s;
  protected readonly c = c;
}
