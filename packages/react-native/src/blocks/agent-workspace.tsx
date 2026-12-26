import { GlobeSimpleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Approval } from "@/components/ui/approval";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Box } from "@/components/ui/box";
import { Conversation } from "@/components/ui/conversation";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { TaskList } from "@/components/ui/task-list";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Example content: replace it with your own. */
const content = {
  title: "Agent workspace",
  views: "View",
  view: { talk: "Work", result: "Result" },
  talk: "Conversation",
  ask: "Make a page for our open day on 16 January.",
  answer: "The page is ready to look at.",
  tasks: [
    { id: "read", title: "Read the notes" },
    { id: "write", title: "Write the page" },
    { id: "check", title: "Check it on a phone" },
    { id: "publish", title: "Put it online" },
  ],
  publish: { title: "Put this page online?", details: "Anyone with the link can see it." },
  online: "The page is online",
  kept: "The page stays private",
  change: "Ask for a change",
  noted: "Changed. Have a look at version 2.",
  page: { title: "Open day page", type: "Web page" },
  versions: [
    { title: "Come and see the studio", date: "16 January, 10:00 to 16:00", text: "Meet the team, try the tools and take a print home." },
    {
      title: "An open day for everyone",
      date: "16 January, 10:00 to 16:00",
      text: "Meet the team, try the tools and take a print home. Children are welcome.",
    },
  ],
};

/** An agent at work: the conversation and its tasks on one side, what it makes on the other. Narrow screens switch between them. */
export function AgentWorkspace() {
  const [view, setView] = useState("talk");
  const [publish, setPublish] = useState<"waiting" | "approved" | "denied">("waiting");
  const [online, setOnline] = useState(false);
  const [draft, setDraft] = useState("");
  const [asked, setAsked] = useState<string[]>([]);
  const [writing, setWriting] = useState(false);
  const [version, setVersion] = useState(0);
  const [versions, setVersions] = useState(1);
  const page = content.versions[version];

  // The example plays the work. Follow your agent here instead.
  useEffect(() => {
    if (publish !== "approved" || online) return;
    const timer = setTimeout(() => setOnline(true), 1500);
    return () => clearTimeout(timer);
  }, [publish, online]);
  useEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => {
      setWriting(false);
      setVersions(2);
      setVersion(1);
    }, 1500);
    return () => clearTimeout(timer);
  }, [writing]);

  return (
    <Box w="100%" aria-label={content.title}>
      <ToggleGroup mb={3} size="sm" aria-label={content.views} value={view} onValueChange={(value) => value && setView(value)}>
        {Object.entries(content.view).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Box h={600}>
        {view === "talk" ? (
          <Box flex radius="xl" border bg="bg" style={{ overflow: "hidden" }}>
            <Conversation flex aria-label={content.talk}>
              <Message from="user">{content.ask}</Message>
              <TaskList
                tasks={content.tasks.map((task, i) => ({
                  ...task,
                  status:
                    i < 3 ? "done" : online ? "done" : publish === "approved" ? "running" : publish === "denied" ? "skipped" : "waiting",
                }))}
              />
              <Message>{content.answer}</Message>
              <Approval
                title={content.publish.title}
                details={content.publish.details}
                allowAlways={false}
                status={publish}
                result={publish === "denied" ? content.kept : online ? content.online : undefined}
                onAllow={() => setPublish("approved")}
                onDeny={() => setPublish("denied")}
              />
              {asked.map((text, i) => (
                <Message key={i} from="user">
                  {text}
                </Message>
              ))}
              {asked.length > 0 && !writing && <Message>{content.noted}</Message>}
            </Conversation>
            <Box px={3} pb={3}>
              <PromptInput
                value={draft}
                onValueChange={setDraft}
                status={writing ? "writing" : "ready"}
                labels={{ placeholder: content.change }}
                onStop={() => setWriting(false)}
                onSend={() => {
                  setAsked([...asked, draft.trim()]);
                  setDraft("");
                  setWriting(true);
                }}
              />
            </Box>
          </Box>
        ) : (
          <ArtifactPanel
            flex
            title={content.page.title}
            icon={<GlobeSimpleStrokeIcon />}
            status={writing ? "writing" : "ready"}
            version={version}
            versions={versions}
            onVersionChange={setVersion}
            code={`<main>\n  <p>${page.date}</p>\n  <h1>${page.title}</h1>\n  <p>${page.text}</p>\n</main>`}
            preview={
              <Box flex align="center" justify="center" gap={3} p={6}>
                <Box radius="full" bg="primarySubtle" px={3} py={1}>
                  <Text align="center" variant="caption" weight="medium" color="link">
                    {page.date}
                  </Text>
                </Box>
                <Text align="center" variant="h3" weight="semibold">
                  {page.title}
                </Text>
                <Text align="center" variant="small" color="fgMuted" style={{ maxWidth: 320 }}>
                  {page.text}
                </Text>
              </Box>
            }
          />
        )}
      </Box>
    </Box>
  );
}
