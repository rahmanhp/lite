import { useState } from "react";
import { AgentCard } from "@/components/ui/agent-card";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Checkpoint } from "@/components/ui/checkpoint";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { ImageGeneration } from "@/components/ui/image-generation";
import { Plan } from "@/components/ui/plan";
import { Queue, type QueueItem } from "@/components/ui/queue";
import { RunTimeline } from "@/components/ui/run-timeline";
import { StackTrace } from "@/components/ui/stack-trace";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "@/components/ui/status-mark";
import { SubagentTree } from "@/components/ui/subagent-tree";
import { TaskList } from "@/components/ui/task-list";
import { Terminal } from "@/components/ui/terminal";
import { TestResults } from "@/components/ui/test-results";
import { Text } from "@/components/ui/text";
import { Transcript } from "@/components/ui/transcript";
import { VoiceInput } from "@/components/ui/voice-input";
import { VoiceOrb } from "@/components/ui/voice-orb";
import { WebPreview } from "@/components/ui/web-preview";

const STEPS = [
  { id: "1", title: "Read the price page", details: "src/pages/pricing.tsx" },
  { id: "2", title: "Add a switch for monthly and yearly" },
  { id: "3", title: "Test it on a phone" },
];
const BEFORE = "export const price = 12;\nexport const plan = \"Team\";\nexport const seats = 5;\nexport const currency = \"USD\";\nexport const trial = 14;\nexport const support = true;\nexport const sso = false;\nexport const audit = false;\nexport const api = true;\n";
const AFTER = BEFORE.replace("12;", "15;").replace("audit = false", "audit = true").replace("export const api = true;\n", "export const api = true;\nexport const roles = 3;\n");
const esc = String.fromCharCode(27);
/** A drawing, so the gallery needs no network. */
export const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#60a5fa"/><circle cx="290" cy="90" r="46" fill="#fff"/><path d="M0 300 130 150l80 90 60-60 130 120z" fill="#1d4ed8"/></svg>')}`;

function QueueDemo() {
  const [items, setItems] = useState<QueueItem[]>([
    { id: "1", text: "Also write the email for the launch" },
    { id: "2", text: "Check the words on the price page", details: "pricing.pdf" },
    { id: "3", text: "Make a list of everyone who should know about the new date" },
  ]);
  return <Queue items={items} onItemsChange={setItems} onSendNow={() => {}} />;
}

function CheckpointDemo() {
  const [restored, setRestored] = useState(false);
  return (
    <Box gap={6}>
      <Checkpoint title="Before the new header" details="9:41" warning="The 3 changes after it go away." restored={restored} onRestore={() => setRestored(true)} />
      <Checkpoint title="First version" restored />
    </Box>
  );
}

function TreeDemo() {
  const [value, setValue] = useState("2");
  return (
    <SubagentTree
      value={value}
      onValueChange={setValue}
      agents={[
        {
          id: "1",
          name: "Lead",
          status: "running",
          task: "Plan the launch",
          time: "2m 4s",
          children: [
            { id: "2", name: "Researcher", status: "done", task: "Compared 6 price pages", time: "48s" },
            { id: "3", name: "Writer", status: "running", task: "Writing the email", time: "31s", children: [{ id: "4", name: "Editor", status: "pending", task: "Waits for the email" }] },
            { id: "5", name: "Tester", status: "error", task: "No access to the test page" },
          ],
        },
      ]}
    />
  );
}

export const agents = {
  "status-mark": () => (
    <Box gap={3}>
      {(Object.keys(WORK_STATUS_LABELS) as WorkStatus[]).map((status) => (
        <Box key={status} row align="center" gap={3}>
          <StatusMark status={status} />
          <Text variant="small">{WORK_STATUS_LABELS[status]}</Text>
        </Box>
      ))}
    </Box>
  ),
  plan: () => (
    <Box gap={4}>
      <Plan title="New price page" summary="A switch for monthly and yearly prices, without a new page." steps={STEPS} note="About 10 minutes" onStart={() => {}} onEdit={() => {}} />
      <Plan title="New price page" steps={STEPS.slice(0, 1)} status="writing" />
    </Box>
  ),
  "task-list": () => (
    <Box gap={4}>
      <TaskList
        tasks={[
          { id: "1", title: "Read the price page", status: "done" },
          { id: "2", title: "Add the switch", status: "running", details: "Editing pricing.tsx" },
          { id: "3", title: "Ask for the new prices", status: "waiting" },
          { id: "4", title: "Test it on a phone" },
        ]}
      />
      <TaskList defaultOpen={false} tasks={[{ id: "1", title: "Add the switch", status: "running" }, { id: "2", title: "Test it on a phone" }]} />
    </Box>
  ),
  checkpoint: CheckpointDemo,
  queue: QueueDemo,
  "agent-card": () => (
    <AgentCard
      name="Researcher"
      role="Finds and compares sources"
      status="running"
      activity="Reading 12 price pages"
      tools={["Web search", "Files"]}
      facts={[
        { label: "Time", value: "1m 12s" },
        { label: "Cost", value: "$0.08" },
      ]}
      actions={
        <Button size="sm" variant="secondary">
          Stop
        </Button>
      }
    />
  ),
  "subagent-tree": TreeDemo,
  "run-timeline": () => (
    <RunTimeline
      now={8200}
      spans={[
        { id: "1", name: "Answer the question", kind: "agent", start: 0 },
        { id: "2", name: "Think", kind: "model", start: 0, end: 1800, depth: 1, details: "1,240 tokens in, 310 out" },
        { id: "3", name: "Search files", start: 1800, end: 3100, depth: 1 },
        { id: "4", name: "Open calendar", start: 1900, end: 2600, depth: 1, error: true },
        { id: "5", name: "Send the email?", kind: "wait", start: 3100, end: 6400, depth: 1 },
        { id: "6", name: "Write", kind: "model", start: 6400, depth: 1 },
      ]}
    />
  ),
  "artifact-panel": () => (
    <Box style={{ height: 320 }}>
      <ArtifactPanel
        title="Launch email"
        type="Document"
        code={"# We launch on 12 March\n\nHello everyone,"}
        preview={
          <Box p={4} gap={2}>
            <Text variant="h3">We launch on 12 March</Text>
            <Text>Hello everyone,</Text>
          </Box>
        }
        version={1}
        versions={3}
        onDownload={() => {}}
        onClose={() => {}}
        expanded={false}
        onExpandedChange={() => {}}
      />
    </Box>
  ),
  "diff-viewer": () => (
    <Box gap={4}>
      <DiffViewer name="src/pricing.ts" before={BEFORE} after={AFTER} context={1} status="waiting" />
      <DiffViewer name="src/pricing.ts" before={BEFORE} after={BEFORE} status="accepted" />
    </Box>
  ),
  terminal: () => (
    <Terminal
      title="lite"
      entries={[
        { id: "1", command: "npm test", output: `${esc}[32m✓${esc}[0m 12 tests passed\n${esc}[31m✗${esc}[0m 1 failed: ${esc}[1mprice${esc}[0m`, exitCode: 1 },
        { id: "2", command: "npm test price" },
      ]}
    />
  ),
  "stack-trace": () => (
    <StackTrace
      stack={"TypeError: Cannot read property 'price' of undefined\n    at getPrice (src/pricing.ts:12:18)\n    at PricePage (src/pages/pricing.tsx:40:11)\n    at renderWithHooks (node_modules/react-dom/index.js:1200:3)\n    at mountComponent (node_modules/react-dom/index.js:900:7)"}
      excerpt={{ start: 11, line: 12, code: "function getPrice(plan) {\n  return plans[plan].price;\n}" }}
      onOpen={() => {}}
    />
  ),
  "test-results": () => (
    <TestResults
      onRerun={() => {}}
      suites={[
        {
          name: "pricing.test.ts",
          tests: [
            { id: "1", name: "shows the monthly price", status: "passed", time: 12 },
            { id: "2", name: "switches to yearly", status: "failed", time: 1320, error: "Expected $144\nReceived $12" },
            { id: "3", name: "keeps the choice", status: "skipped" },
          ],
        },
      ]}
    />
  ),
  "voice-input": () => (
    <Box gap={4}>
      <VoiceInput />
      <VoiceInput status="listening" level={0.7} />
      <VoiceInput status="processing" />
      <VoiceInput status="error" />
    </Box>
  ),
  "voice-orb": () => (
    <Box row justify="around" align="center">
      <VoiceOrb size="sm" status="listening" level={0.5} showLabel />
      <VoiceOrb status="speaking" level={0.6} showLabel />
    </Box>
  ),
  transcript: () => (
    <Transcript
      time={9}
      onSeek={() => {}}
      segments={[
        { id: "1", speaker: "Ana", start: 0, end: 5, text: "Good morning. Let's look at the launch." },
        { id: "2", speaker: "Ana", start: 5, end: 12, text: "The date is 12 March, and the price page is still open." },
        { id: "3", speaker: "Ben", start: 12, end: 18, text: "I can finish it on Friday.", interim: true },
      ]}
    />
  ),
  "image-generation": () => (
    <ImageGeneration
      prompt="A quiet office in the morning"
      value="1"
      onValueChange={() => {}}
      onDownload={() => {}}
      onRetry={() => {}}
      images={[
        { id: "1", alt: "An office with a blue wall", src: PICTURE },
        { id: "2", alt: "An office with plants", status: "creating", progress: 40 },
        { id: "3", alt: "An office at night", status: "waiting" },
        { id: "4", alt: "An empty office", status: "error" },
      ]}
    />
  ),
  "web-preview": () => (
    <Box style={{ height: 260 }}>
      <WebPreview title="Price page" address="localhost:3000/pricing" html="<body style='font-family:sans-serif;padding:24px'><h1>Prices</h1><p>Pick a plan.</p></body>" onBack={() => {}} onAddressChange={() => {}} openHref="https://example.com" />
    </Box>
  ),
};
