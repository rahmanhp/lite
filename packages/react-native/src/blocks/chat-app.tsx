import { MenuStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { ConversationList } from "@/components/ui/conversation-list";
import { Conversation } from "@/components/ui/conversation";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { MessageActions } from "@/components/ui/message-actions";
import { AssistantMark, Message } from "@/components/ui/message";
import { ModelPicker } from "@/components/ui/model-picker";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";
import { TypingIndicator } from "@/components/ui/typing-indicator";

type Turn = { from: "user" | "assistant"; text: string };

/** Example content: replace it with your own. */
const content = {
  chats: "Conversations",
  open: "Open conversations",
  untitled: "New chat",
  delete: "Delete",
  models: [
    { id: "fast", name: "Fast", description: "Quick answers for daily work" },
    { id: "deep", name: "Deep", description: "Takes longer, thinks further" },
  ],
  welcome: "What are we working on?",
  suggestionsLabel: "Suggestions",
  suggestions: ["Plan a launch week", "Rewrite a paragraph", "Compare two options"],
  thinking: "Thinking",
  reply:
    "Start with the one thing people should remember, then plan each day around it: a teaser, the launch, a closer look, a customer story and a thank-you.",
  now: new Date(2026, 11, 24, 12),
  conversations: [
    { id: "launch", title: "Launch week plan", date: new Date(2026, 11, 24, 9) },
    { id: "names", title: "Names for the new plan", date: new Date(2026, 11, 23, 15) },
    { id: "survey", title: "Survey questions", date: new Date(2026, 11, 20, 11) },
  ],
  turns: {
    launch: [
      { from: "user", text: "We launch on Tuesday. What should I post on Monday?" },
      {
        from: "assistant",
        text: "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday, so the launch still has news.",
      },
    ],
    names: [
      { from: "user", text: "Give me three names for our team plan." },
      { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
    ],
    survey: [
      { from: "user", text: "What should I ask after someone cancels?" },
      {
        from: "assistant",
        text: "Ask one thing: what made you decide today? Leave the field open, and offer four short answers under it.",
      },
    ],
  } as Record<string, Turn[]>,
};

/** A whole chat app: earlier conversations, the open one, and the field to write in. The list is a drawer on narrow screens. */
export function ChatApp() {
  const [chats, setChats] = useState(content.conversations);
  const [turns, setTurns] = useState(content.turns);
  const [open, setOpen] = useState("launch");
  const [drawer, setDrawer] = useState(false);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState(content.models[0].id);
  // The reply being written: how many words are on screen. The example plays it; stream your model here instead.
  const [reply, setReply] = useState<{ chat: string; words: number } | null>(null);
  const count = useRef(0);
  const words = content.reply.split(" ");
  const total = words.length;

  useEffect(() => {
    if (!reply) return;
    const timer = setTimeout(
      () => {
        if (reply.words < total) return setReply({ ...reply, words: reply.words + 1 });
        setTurns((all) => ({ ...all, [reply.chat]: [...(all[reply.chat] ?? []), { from: "assistant", text: content.reply }] }));
        setReply(null);
      },
      reply.words === 0 ? 900 : 45,
    );
    return () => clearTimeout(timer);
  }, [reply, total]);

  const stop = () => {
    if (!reply) return;
    if (reply.words > 0) {
      const text = words.slice(0, reply.words).join(" ");
      setTurns({ ...turns, [reply.chat]: [...(turns[reply.chat] ?? []), { from: "assistant", text }] });
    }
    setReply(null);
  };
  const show = (id: string) => {
    stop();
    setOpen(id);
    setDrawer(false);
  };
  const send = (text: string) => {
    if (reply) return;
    let chat = open;
    if (!chats.some((item) => item.id === chat)) {
      count.current += 1;
      chat = `new-${count.current}`;
      setChats([{ id: chat, title: text, date: content.now }, ...chats]);
      setOpen(chat);
    }
    setTurns({ ...turns, [chat]: [...(turns[chat] ?? []), { from: "user", text }] });
    setReply({ chat, words: 0 });
    setDraft("");
  };

  const current = turns[open] ?? [];
  const list = (
    <ConversationList
      h="100%"
      w="100%"
      items={chats}
      now={content.now}
      value={open}
      onValueChange={show}
      onNew={() => show("")}
      menu={(item) => (
        <DropdownMenuItem
          tone="danger"
          onSelect={() => {
            setChats(chats.filter((other) => other.id !== item.id));
            if (item.id === open) show("");
          }}
        >
          {content.delete}
        </DropdownMenuItem>
      )}
    />
  );
  return (
    <Box w="100%">
      <Box row h={560} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box flex>
          <Box row h={48} align="center" gap={2} borderBottom px={4}>
            <NavDrawer
              open={drawer}
              onOpenChange={setDrawer}
              title={content.chats}
              closeWhenWide={false}
              trigger={
                <NavDrawerTrigger asChild>
                  <IconButton ml={-2} size="sm" aria-label={content.open}>
                    <MenuStrokeIcon />
                  </IconButton>
                </NavDrawerTrigger>
              }
            >
              {list}
            </NavDrawer>
            <Text truncate variant="small" weight="semibold" role="heading">
              {chats.find((item) => item.id === open)?.title ?? content.untitled}
            </Text>
          </Box>
          <Conversation
            key={open}
            flex
            empty={
              <>
                <AssistantMark size={44} />
                <Box>
                  <Text variant="h5" weight="semibold">
                    {content.welcome}
                  </Text>
                </Box>
                <Suggestions justify="center" aria-label={content.suggestionsLabel}>
                  {content.suggestions.map((text) => (
                    <Suggestion key={text} onSelect={send}>
                      {text}
                    </Suggestion>
                  ))}
                </Suggestions>
              </>
            }
          >
            {current.map((turn, i) => (
              <Message key={i} from={turn.from} actions={turn.from === "assistant" ? <MessageActions text={turn.text} /> : undefined}>
                {turn.text}
              </Message>
            ))}
            {reply && reply.chat === open && (
              <Message key={"reply"} status="writing">
                {reply.words === 0 ? <TypingIndicator label={content.thinking} /> : words.slice(0, reply.words).join(" ")}
              </Message>
            )}
          </Conversation>
          <Box px={4} pb={4}>
            <PromptInput
              value={draft}
              onValueChange={setDraft}
              status={reply ? "writing" : "ready"}
              onSend={() => send(draft.trim())}
              onStop={stop}
              toolbar={<ModelPicker models={content.models} value={model} onValueChange={setModel} />}
              style={{ maxWidth: 640, alignSelf: "center" }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
