/** @jsxImportSource preact */
import { globeSimpleStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Approval } from "@/components/ui/approval/preact";
import { ArtifactPanel } from "@/components/ui/artifact-panel/preact";
import { Conversation } from "@/components/ui/conversation/preact";
import { Message } from "@/components/ui/message/preact";
import { PromptInput } from "@/components/ui/prompt-input/preact";
import { TaskList } from "@/components/ui/task-list/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const GlobeSimpleStrokeIcon = createIcon(globeSimpleStrokeIcon);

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
    { title: "An open day for everyone", date: "16 January, 10:00 to 16:00", text: "Meet the team, try the tools and take a print home. Children are welcome." },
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
    <section aria-label={content.title} className="w-full @container">
      <ToggleGroup
        type="single"
        size="sm"
        className="mb-3 @min-[38rem]:hidden"
        aria-label={content.views}
        value={view}
        onValueChange={(value) => value && setView(value)}
      >
        {Object.entries(content.view).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex h-150 gap-3">
        <div
          className={cn(
            "min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg @min-[38rem]:flex @min-[38rem]:w-72 @min-[38rem]:shrink-0 @md:w-88",
            view === "talk" ? "flex w-full" : "hidden",
          )}
        >
          <Conversation aria-label={content.talk} className="flex-1">
            <Message from="user">{content.ask}</Message>
            <TaskList
              className="shrink-0"
              tasks={content.tasks.map((task, i) => ({
                ...task,
                status:
                  i < 3 ? "done" : online ? "done" : publish === "approved" ? "running" : publish === "denied" ? "skipped" : "waiting",
              }))}
            />
            <Message>{content.answer}</Message>
            <Approval
              className="shrink-0"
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
          <div className="p-3 pt-0">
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
          </div>
        </div>
        <div className={cn("min-w-0 flex-1 @min-[38rem]:block", view === "result" ? "block" : "hidden")}>
          <ArtifactPanel
            title={content.page.title}
            type={content.page.type}
            icon={<GlobeSimpleStrokeIcon />}
            status={writing ? "writing" : "ready"}
            version={version}
            versions={versions}
            onVersionChange={setVersion}
            code={`<main>\n  <p>${page.date}</p>\n  <h1>${page.title}</h1>\n  <p>${page.text}</p>\n</main>`}
            preview={
              <div className="flex min-h-full flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="rounded-full bg-primary-subtle px-3 py-1 text-caption font-medium text-link">{page.date}</p>
                <p className="text-h3 font-semibold text-balance">{page.title}</p>
                <p className="max-w-80 text-small text-fg-muted">{page.text}</p>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
