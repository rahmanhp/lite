"use client";

import { useEffect, useRef, useState } from "react";
import { Approval } from "@/components/ui/approval";
import { Attachment, type AttachmentStatus } from "@/components/ui/attachment";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AssistantMark, Message } from "@/components/ui/message";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput, type PromptFile } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { ToolCall } from "@/components/ui/tool-call";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { chatDemo as c } from "@/content/chat-demo";

/**
 * Working demos of the AI chat components, for the docs pages and the component preview. They play both sides: a sent
 * message gets a written answer from `chatDemo`, with no network.
 */

export function MessageActionsDemo({ rating: initial = null, retry = true }: { rating?: MessageRating; retry?: boolean }) {
  const [rating, setRating] = useState<MessageRating>(initial);
  return <MessageActions text={c.reply} rating={rating} onRatingChange={setRating} onRetry={retry ? () => setRating(null) : undefined} />;
}

/** The versions of one reply; `bare` shows the switcher alone. */
export function BranchSwitcherDemo({ index: initial = 1, bare = false }: { index?: number; bare?: boolean }) {
  const [index, setIndex] = useState(initial);
  const switcher = <BranchSwitcher index={index} count={c.versions.length} onIndexChange={setIndex} className="-ml-2" />;
  if (bare) return switcher;
  return (
    <Message actions={switcher} className="max-w-120">
      {c.versions[index]}
    </Message>
  );
}

export function AttachmentDemo({ file = "brief", status: initial = "ready" }: { file?: keyof typeof c.files; status?: AttachmentStatus }) {
  const [status, setStatus] = useState(initial);
  const [shown, setShown] = useState(true);
  if (!shown) return null;
  return (
    <Attachment
      name={c.files[file].name}
      size={c.files[file].size}
      status={status}
      progress={60}
      onRemove={() => setShown(false)}
      onRetry={() => setStatus("uploading")}
    />
  );
}

export function ModelPickerDemo() {
  const [model, setModel] = useState<string>(c.models[0].id);
  return <ModelPicker models={[...c.models]} value={model} onValueChange={setModel} />;
}

/** A tool that failed: Try again runs it, and then it works. */
export function ToolCallRetryDemo() {
  const [status, setStatus] = useState<"error" | "running" | "done">("error");
  useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => setStatus("done"), 1500);
    return () => clearTimeout(timer);
  }, [status]);
  return <ToolCall name={c.tool.name} status={status} details={c.tool[status]} onRetry={() => setStatus("running")} />;
}

export function ApprovalDemo() {
  const [answer, setAnswer] = useState<"once" | "always" | "denied" | null>(null);
  return (
    <Approval
      title={c.approval.title}
      details={c.approval.details}
      status={answer === null ? "waiting" : answer === "denied" ? "denied" : "approved"}
      result={answer ? c.approval[answer] : undefined}
      onAllow={setAnswer}
      onDeny={() => setAnswer("denied")}
    />
  );
}

export function ClarifyingQuestionDemo({ multiple = false }: { multiple?: boolean }) {
  const { question, answers, questionSeveral, answersSeveral } = c.clarifying;
  return (
    <ClarifyingQuestion
      question={multiple ? questionSeveral : question}
      answers={[...(multiple ? answersSeveral : answers)]}
      multiple={multiple}
      onSkip={() => undefined}
    />
  );
}

/** Prompt Input on its own. Send turns into Stop for a moment, then the field is empty again. */
export function PromptInputDemo({
  value: initial = "",
  files: initialFiles = [],
  writing: startWriting = false,
  placeholder,
}: {
  value?: string;
  files?: { file: keyof typeof c.files; status?: AttachmentStatus }[];
  writing?: boolean;
  placeholder?: string;
}) {
  const [value, setValue] = useState(initial);
  const [files, setFiles] = useState<PromptFile[]>(() =>
    initialFiles.map(({ file, status }) => ({ ...c.files[file], status, progress: status === "uploading" ? 60 : undefined })),
  );
  const [writing, setWriting] = useState(startWriting);
  const [model, setModel] = useState<string>(c.models[0].id);
  const uploading = files.some((file) => file.status === "uploading");
  return (
    <PromptInput
      value={value}
      onValueChange={setValue}
      files={files}
      onFilesChange={setFiles}
      status={writing ? "writing" : "ready"}
      onSend={() => {
        setValue("");
        setFiles([]);
        setWriting(true);
      }}
      onStop={() => setWriting(false)}
      onVoice={() => setValue(c.prompt)}
      toolbar={<ModelPicker models={[...c.models]} value={model} onValueChange={setModel} />}
      labels={placeholder ? { placeholder } : undefined}
      message={uploading ? c.uploadHint : undefined}
      className="max-w-120"
    />
  );
}

type Turn = { id: number; from: "user" | "assistant"; text: string; status?: "waiting" | "writing" };

/** A whole chat: type a message and a reply is written word by word. `empty` starts with the welcome. */
export function ConversationDemo({ empty = false }: { empty?: boolean }) {
  const [turns, setTurns] = useState<Turn[]>(() => (empty ? [] : c.conversation.messages.map((message, id) => ({ id, ...message }))));
  const [value, setValue] = useState("");
  const replies = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const last = turns[turns.length - 1];
  const writing = last?.status !== undefined;

  const send = (text: string) => {
    const words = c.conversation.replies[replies.current % c.conversation.replies.length].split(" ");
    replies.current += 1;
    const id = turns.length;
    setTurns([...turns, { id, from: "user", text }, { id: id + 1, from: "assistant", text: "", status: "waiting" }]);
    setValue("");
    const write = (count: number) => {
      const status = count < words.length ? ("writing" as const) : undefined;
      setTurns((now) => now.map((turn) => (turn.id === id + 1 ? { ...turn, text: words.slice(0, count).join(" "), status } : turn)));
      if (status) timer.current = setTimeout(() => write(count + 1), 70);
    };
    timer.current = setTimeout(() => write(1), 1200);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setTurns((now) => now.filter((turn) => turn.text !== "").map((turn) => ({ ...turn, status: undefined })));
  };

  return (
    <div className="flex h-105 w-full max-w-160 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left">
      <Conversation
        className="h-auto flex-1"
        labels={{ conversation: c.conversation.height }}
        empty={
          <>
            <div className="flex flex-col items-center gap-3">
              <AssistantMark className="size-11" />
              <p className="text-h5 text-fg">{c.conversation.welcome}</p>
            </div>
            <Suggestions layout="list" aria-label={c.suggestionsLabel}>
              {c.suggestions.map((text) => (
                <Suggestion key={text} onSelect={send}>
                  {text}
                </Suggestion>
              ))}
            </Suggestions>
          </>
        }
      >
        {turns.map((turn) =>
          turn.status === "waiting" ? (
            <TypingIndicator key={turn.id} label={c.thinking} />
          ) : (
            <Message key={turn.id} from={turn.from} status={turn.status ?? "done"}>
              {turn.text}
            </Message>
          ),
        )}
      </Conversation>
      <PromptInput
        value={value}
        onValueChange={setValue}
        status={writing ? "writing" : "ready"}
        onSend={() => send(value.trim())}
        onStop={stop}
        toolbar={<ContextMeter used={64_000} total={200_000} className="px-2" />}
        className="gap-0 px-3 pb-3"
      />
    </div>
  );
}

export function ConversationListDemo({ empty = false }: { empty?: boolean }) {
  const [items, setItems] = useState(() => (empty ? [] : [...c.list.items]));
  const [open, setOpen] = useState<string>(c.list.items[0].id);
  return (
    <ConversationList
      items={items}
      value={open}
      onValueChange={setOpen}
      onNew={() => setOpen("")}
      now={new Date(c.list.now)}
      menu={(item) => (
        <>
          <DropdownMenuItem>{c.list.menu.rename}</DropdownMenuItem>
          <DropdownMenuItem>{c.list.menu.share}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => setItems((now) => now.filter((other) => other.id !== item.id))}>
            {c.list.menu.delete}
          </DropdownMenuItem>
        </>
      )}
      className="rounded-xl border border-line text-left"
    />
  );
}
