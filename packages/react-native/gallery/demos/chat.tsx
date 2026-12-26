import { FileTextStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Approval } from "@/components/ui/approval";
import { Attachment } from "@/components/ui/attachment";
import { Box } from "@/components/ui/box";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { AssistantMark, Message } from "@/components/ui/message";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput, type PromptFile } from "@/components/ui/prompt-input";
import { Reasoning } from "@/components/ui/reasoning";
import { SourceList, SourceMark, Sources, type Source } from "@/components/ui/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";
import { ToolCall } from "@/components/ui/tool-call";
import { TypingIndicator } from "@/components/ui/typing-indicator";

const REPLY = "The launch is on 12 March. Design is done, and the two open points are the price page and the email.";
const MODELS = [
  { id: "fast", name: "Lite Fast", description: "Quick answers for everyday work" },
  { id: "deep", name: "Lite Deep", description: "Takes longer, for hard questions" },
  { id: "max", name: "Lite Max", description: "Only in the Team plan", disabled: true },
];
const SOURCES: Source[] = [
  { title: "Launch brief", address: "brief.pdf, page 4", href: "https://example.com/brief" },
  { title: "Price page draft", href: "https://example.com/pricing" },
  { title: "Notes from Monday", address: "Meeting notes" },
];

function ActionsDemo() {
  const [rating, setRating] = useState<MessageRating>("good");
  const [index, setIndex] = useState(1);
  return (
    <MessageActions text={REPLY} rating={rating} onRatingChange={setRating} onRetry={() => {}}>
      <BranchSwitcher index={index} count={3} onIndexChange={setIndex} />
    </MessageActions>
  );
}

function PromptDemo() {
  const [value, setValue] = useState("");
  const [model, setModel] = useState("fast");
  const [files, setFiles] = useState<PromptFile[]>([
    { id: "1", name: "brief.pdf", size: 1_200_000 },
    { id: "2", name: "photo.png", status: "uploading", progress: 40 },
  ]);
  return (
    <Box gap={4}>
      <PromptInput value={value} onValueChange={setValue} onAdd={() => {}} onVoice={() => {}} toolbar={<ModelPicker models={MODELS} value={model} onValueChange={setModel} />} onSend={() => setValue("")} />
      <PromptInput value="What is still open?" onValueChange={() => {}} files={files} onFilesChange={setFiles} onAdd={() => {}} message="Wait until photo.png is uploaded." />
    </Box>
  );
}

function ConversationDemo() {
  const [messages, setMessages] = useState([
    { id: 1, from: "user" as const, text: "When do we launch?" },
    { id: 2, from: "assistant" as const, text: REPLY },
  ]);
  const [value, setValue] = useState("");
  return (
    <Box border radius="card" style={{ height: 440, overflow: "hidden" }}>
      <Conversation>
        {messages.map((message) => (
          <Message key={message.id} from={message.from}>
            {message.text}
          </Message>
        ))}
      </Conversation>
      <PromptInput
        m={3}
        value={value}
        onValueChange={setValue}
        onSend={() => {
          const id = messages.length + 1;
          setMessages([...messages, { id, from: "user", text: value }, { id: id + 1, from: "assistant", text: REPLY }]);
          setValue("");
        }}
      />
    </Box>
  );
}

function ListDemo() {
  const [value, setValue] = useState("1");
  return (
    <ConversationList
      value={value}
      onValueChange={setValue}
      onNew={() => {}}
      now={new Date(2026, 2, 12)}
      items={[
        { id: "1", title: "Launch plan", date: new Date(2026, 2, 12) },
        { id: "2", title: "Words for the price page", date: new Date(2026, 2, 11) },
        { id: "3", title: "Ideas for the email that goes out on the day of the launch", date: new Date(2026, 2, 8) },
        { id: "4", title: "Team lunch", date: new Date(2026, 0, 20) },
      ]}
      menu={() => (
        <>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>
        </>
      )}
    />
  );
}

export const chat = {
  message: () => (
    <Box gap={5}>
      <Message from="user">When do we launch, and what is still open?</Message>
      <Message>{REPLY}</Message>
      <Message status="writing">Looking at the plan</Message>
      <Message status="error" onRetry={() => {}} />
    </Box>
  ),
  conversation: ConversationDemo,
  "message-actions": ActionsDemo,
  "branch-switcher": () => <BranchSwitcher index={0} count={3} />,
  "typing-indicator": () => (
    <Box gap={3}>
      <TypingIndicator />
      <TypingIndicator label="Reading the brief" />
    </Box>
  ),
  suggestions: () => (
    <Box gap={6}>
      <Box align="center" gap={3}>
        <AssistantMark size={44} />
        <Text variant="h3">What are you working on?</Text>
      </Box>
      <Suggestions aria-label="Suggestions">
        <Suggestion>Plan a launch</Suggestion>
        <Suggestion>Write an email</Suggestion>
        <Suggestion>Explain a chart</Suggestion>
      </Suggestions>
      <Suggestions layout="list" aria-label="Go on">
        <Suggestion>Who does the price page?</Suggestion>
        <Suggestion>Write the email for me</Suggestion>
      </Suggestions>
    </Box>
  ),
  reasoning: () => (
    <Box gap={3}>
      <Reasoning status="thinking" />
      <Reasoning seconds={8} open>
        {"Read the plan and the notes from Monday.\nCompared the dates."}
      </Reasoning>
      <Reasoning seconds={1} />
    </Box>
  ),
  "tool-call": () => (
    <Box gap={3}>
      <ToolCall name="Search files" details="Looking for the launch plan" />
      <ToolCall name="Read brief.pdf" status="done" details="12 pages" icon={<FileTextStrokeIcon />} input={{ file: "brief.pdf", pages: 12 }} output="Launch: 12 March" defaultOpen />
      <ToolCall name="Open calendar" status="error" details="No access to the calendar" onRetry={() => {}} />
    </Box>
  ),
  approval: () => (
    <Box gap={3}>
      <Approval title="Send this email to 240 people?" details="It can't be undone." />
      <Approval title="Send this email to 240 people?" status="approved" result="Allowed once, at 9:41" />
      <Approval title="Delete the old draft?" status="denied" />
    </Box>
  ),
  sources: () => (
    <Box gap={4}>
      <Box row align="center" gap={1}>
        <Text>The launch is on 12 March</Text>
        <SourceMark source={SOURCES[0]!} />
      </Box>
      <Sources items={SOURCES} />
      <SourceList items={SOURCES} />
    </Box>
  ),
  attachment: () => (
    <Box gap={3}>
      <Attachment name="Launch brief with all the comments of the team.pdf" fileSize={1_200_000} onRemove={() => {}} />
      <Attachment name="photo.png" status="uploading" progress={40} onRemove={() => {}} />
      <Attachment name="budget.xlsx" status="error" onRetry={() => {}} onRemove={() => {}} />
    </Box>
  ),
  "prompt-input": PromptDemo,
  "model-picker": () => <ModelPicker models={MODELS} value="fast" />,
  "context-meter": () => (
    <Box gap={3}>
      <Box row gap={4}>
        <ContextMeter used={24_000} total={200_000} />
        <ContextMeter used={170_000} total={200_000} />
        <ContextMeter used={200_000} total={200_000} />
      </Box>
      <ContextMeter variant="bar" used={64_000} total={200_000} />
    </Box>
  ),
  "clarifying-question": () => (
    <Box gap={3}>
      <ClarifyingQuestion question="Who is this email for?" answers={["Customers", "The team", "Press"]} onSkip={() => {}} />
      <ClarifyingQuestion question="Who is this email for?" answers={["Customers", "The team"]} answer={["Customers"]} />
    </Box>
  ),
  "conversation-list": ListDemo,
};
