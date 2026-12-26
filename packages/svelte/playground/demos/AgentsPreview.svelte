<script lang="ts">
  import AgentCardDemo from "./AgentCardDemo.svelte";
  import ArtifactPanelDemo from "./ArtifactPanelDemo.svelte";
  import CheckpointDemo from "./CheckpointDemo.svelte";
  import DiffViewerDemo from "./DiffViewerDemo.svelte";
  import ImageGenerationDemo from "./ImageGenerationDemo.svelte";
  import PlanDemo from "./PlanDemo.svelte";
  import PreviewSection from "./PreviewSection.svelte";
  import QueueDemo from "./QueueDemo.svelte";
  import RunTimelineDemo from "./RunTimelineDemo.svelte";
  import StackTraceDemo from "./StackTraceDemo.svelte";
  import SubagentTreeDemo from "./SubagentTreeDemo.svelte";
  import TaskListDemo from "./TaskListDemo.svelte";
  import TerminalDemo from "./TerminalDemo.svelte";
  import TestResultsDemo from "./TestResultsDemo.svelte";
  import TranscriptDemo from "./TranscriptDemo.svelte";
  import VoiceInputDemo from "./VoiceInputDemo.svelte";
  import VoiceOrbDemo from "./VoiceOrbDemo.svelte";
  import WebPreviewDemo from "./WebPreviewDemo.svelte";
  import WorkflowCanvasDemo from "./WorkflowCanvasDemo.svelte";
  import { Checkpoint } from "@/components/ui/checkpoint";
  import { agentDemo as c } from "@/content/agent-demo";
  import { s } from "./agents";
  import Example from "./Example.svelte";

  /** AI agents and media: the 18 components of the second wave of new components. */
</script>

<PreviewSection id="plan" title={s.plan.title}>
  <Example label={s.plan.states.ready}>
    <PlanDemo />
  </Example>
  <Example label={s.plan.states.writing}>
    <PlanDemo writing />
  </Example>
</PreviewSection>
<PreviewSection id="task-list" title={s.taskList.title}>
  <Example label={s.taskList.states.running}>
    <TaskListDemo />
  </Example>
  <Example label={s.taskList.states.error}>
    <TaskListDemo error />
  </Example>
</PreviewSection>
<PreviewSection id="checkpoint" title={s.checkpoint.title}>
  <Example label={s.checkpoint.states.default}>
    <CheckpointDemo />
  </Example>
  <Example label={s.checkpoint.states.restored}>
    <Checkpoint title={c.checkpoint.title} details={c.checkpoint.details} restored class="max-w-140" />
  </Example>
</PreviewSection>
<PreviewSection id="queue" title={s.queue.title}>
  <Example label={s.queue.states.default}>
    <QueueDemo />
  </Example>
</PreviewSection>
<PreviewSection id="agent-card" title={s.agentCard.title}>
  <Example label={s.agentCard.states.running}>
    <AgentCardDemo />
  </Example>
  <Example label={s.agentCard.states.waiting}>
    <AgentCardDemo waiting />
  </Example>
</PreviewSection>
<PreviewSection id="subagent-tree" title={s.subagentTree.title}>
  <Example label={s.subagentTree.states.default}>
    <SubagentTreeDemo />
  </Example>
</PreviewSection>
<PreviewSection id="run-timeline" title={s.runTimeline.title}>
  <Example label={s.runTimeline.states.done}>
    <RunTimelineDemo />
  </Example>
  <Example label={s.runTimeline.states.live}>
    <RunTimelineDemo live />
  </Example>
</PreviewSection>
<PreviewSection id="artifact-panel" title={s.artifactPanel.title}>
  <Example label={s.artifactPanel.states.default}>
    <ArtifactPanelDemo />
  </Example>
</PreviewSection>
<PreviewSection id="diff-viewer" title={s.diffViewer.title}>
  <Example label={s.diffViewer.states.unified}>
    <DiffViewerDemo />
  </Example>
  <Example label={s.diffViewer.states.split}>
    <DiffViewerDemo split />
  </Example>
</PreviewSection>
<PreviewSection id="terminal" title={s.terminal.title}>
  <Example label={s.terminal.states.done}>
    <TerminalDemo />
  </Example>
  <Example label={s.terminal.states.failed}>
    <TerminalDemo failed />
  </Example>
</PreviewSection>
<PreviewSection id="stack-trace" title={s.stackTrace.title}>
  <Example label={s.stackTrace.states.default}>
    <StackTraceDemo />
  </Example>
</PreviewSection>
<PreviewSection id="test-results" title={s.testResults.title}>
  <Example label={s.testResults.states.failed}>
    <TestResultsDemo />
  </Example>
</PreviewSection>
<PreviewSection id="web-preview" title={s.webPreview.title}>
  <Example label={s.webPreview.states.ready}>
    <WebPreviewDemo />
  </Example>
  <Example label={s.webPreview.states.error}>
    <WebPreviewDemo error />
  </Example>
</PreviewSection>
<PreviewSection id="voice-input" title={s.voiceInput.title}>
  <Example label={s.voiceInput.states.idle}>
    <VoiceInputDemo />
  </Example>
  <Example label={s.voiceInput.states.listening}>
    <VoiceInputDemo status="listening" />
  </Example>
  <Example label={s.voiceInput.states.processing}>
    <VoiceInputDemo status="processing" />
  </Example>
  <Example label={s.voiceInput.states.error}>
    <VoiceInputDemo status="error" />
  </Example>
</PreviewSection>
<PreviewSection id="voice-orb" title={s.voiceOrb.title}>
  <Example label={s.voiceOrb.states.idle}>
    <VoiceOrbDemo />
  </Example>
</PreviewSection>
<PreviewSection id="transcript" title={s.transcript.title}>
  <Example label={s.transcript.states.recording}>
    <TranscriptDemo />
  </Example>
  <Example label={s.transcript.states.live}>
    <TranscriptDemo live />
  </Example>
</PreviewSection>
<PreviewSection id="image-generation" title={s.imageGeneration.title}>
  <Example label={s.imageGeneration.states.done}>
    <ImageGenerationDemo />
  </Example>
  <Example label={s.imageGeneration.states.creating}>
    <ImageGenerationDemo state="creating" />
  </Example>
  <Example label={s.imageGeneration.states.error}>
    <ImageGenerationDemo state="error" />
  </Example>
</PreviewSection>
<PreviewSection id="workflow-canvas" title={s.workflowCanvas.title}>
  <Example label={s.workflowCanvas.states.right}>
    <WorkflowCanvasDemo />
  </Example>
  <Example label={s.workflowCanvas.states.down}>
    <WorkflowCanvasDemo down />
  </Example>
</PreviewSection>
