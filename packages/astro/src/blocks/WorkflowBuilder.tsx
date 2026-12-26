/** @jsxImportSource preact */
import { envelopeStrokeIcon, fileTextStrokeIcon, playSolidIcon, plusStrokeIcon, sparkleStrokeIcon, trashStrokeIcon, wrenchStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { WorkflowCanvas } from "@/components/ui/workflow-canvas/preact";
import type { WorkflowLink } from "@/components/ui/workflow-canvas/workflow-canvas";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";

const FileTextStrokeIcon = createIcon(fileTextStrokeIcon);
const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);
const WrenchStrokeIcon = createIcon(wrenchStrokeIcon);
const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);
const PlaySolidIcon = createIcon(playSolidIcon);
const TrashStrokeIcon = createIcon(trashStrokeIcon);

type Kind = "start" | "model" | "tool" | "mail";
type Step = { id: string; kind: Kind; title: string; does: string };
/** Example content: replace it with your own. */
const content = {
  title: "Answer new requests",
  test: "Test it",
  testing: "Testing",
  passed: "The test went through",
  add: "Add a step",
  kinds: { start: "Start", model: "Ask the assistant", tool: "Use a tool", mail: "Send an email" } as Record<Kind, string>,
  fresh: "New step",
  edit: "Step",
  name: "Name",
  does: "What it does",
  remove: "Remove step",
  removed: (name: string) => `Removed ${name}`,
  first: "The start of a workflow cannot be removed.",
  empty: "Pick a step to change it.",
  steps: [
    { id: "form", kind: "start", title: "New request", does: "Runs when someone sends the form." },
    { id: "sort", kind: "model", title: "Sort it", does: "Decide if this is a question or a bug." },
    { id: "ticket", kind: "tool", title: "Make a ticket", does: "Add it to the list of the support team." },
    { id: "send", kind: "mail", title: "Send answer", does: "Email the person who asked." },
  ] as Step[],
};
const ICONS: Record<Kind, Content> = {
  start: <FileTextStrokeIcon />,
  model: <SparkleStrokeIcon />,
  tool: <WrenchStrokeIcon />,
  mail: <EnvelopeStrokeIcon />,
};
/** An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on. */
export function WorkflowBuilder() {
  const [steps, setSteps] = useState(content.steps);
  const [chosen, setChosen] = useState<string | undefined>("sort");
  const [message, setMessage] = useState("");
  // The step the test is at. The example plays it; follow your own run here instead.
  const [at, setAt] = useState<number | null>(null);
  const count = useRef(0);
  const name = useRef<HTMLInputElement>(null);
  const step = steps.find((item) => item.id === chosen);
  const testing = at !== null && at < steps.length;
  const total = steps.length;

  useEffect(() => {
    if (at === null || at >= total) return;
    const timer = setTimeout(() => {
      setAt(at + 1);
      if (at + 1 === total) setMessage(content.passed);
    }, 900);
    return () => clearTimeout(timer);
  }, [at, total]);

  const links: WorkflowLink[] = steps.slice(1).map((item, i) => ({ from: steps[i].id, to: item.id }));
  const change = (part: Partial<Step>) => setSteps(steps.map((item) => (item.id === chosen ? { ...item, ...part } : item)));
  const add = (kind: Kind) => {
    count.current += 1;
    const id = `step-${count.current}`;
    const after = step ? steps.indexOf(step) + 1 : steps.length;
    setSteps([...steps.slice(0, after), { id, kind, title: content.fresh, does: "" }, ...steps.slice(after)]);
    setChosen(id);
    setAt(null);
    setMessage("");
  };
  return (
    <div className="w-full max-w-240 @container">
      <div className="overflow-hidden rounded-lg border border-line bg-bg">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h2 className="text-small font-semibold">{content.title}</h2>
            <p role="status" className="text-caption text-fg-muted">
              {testing ? content.testing : message}
            </p>
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="secondary" disabled={testing}>
                  <PlusStrokeIcon aria-hidden="true" />
                  {content.add}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onCloseAutoFocus={(event) => {
                  // A new step is named first.
                  if (step?.title !== content.fresh) return;
                  event.preventDefault();
                  name.current?.select();
                }}
              >
                {(["model", "tool", "mail"] as const).map((kind) => (
                  <DropdownMenuItem key={kind} onSelect={() => add(kind)}>
                    {ICONS[kind]}
                    {content.kinds[kind]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size="sm"
              aria-disabled={testing || undefined}
              onClick={() => {
                if (testing) return;
                setMessage("");
                setAt(0);
              }}
            >
              <PlaySolidIcon aria-hidden="true" />
              {content.test}
            </Button>
          </div>
        </header>
        <div className="grid @min-[34rem]:grid-cols-[1fr_16rem]">
          <WorkflowCanvas
            // A new number of steps is shown from the start again.
            key={steps.length}
            className="h-120 rounded-none border-0"
            direction="down"
            steps={steps.map((item, i) => ({
              id: item.id,
              title: item.title || content.fresh,
              details: content.kinds[item.kind],
              icon: ICONS[item.kind],
              status: at === null ? undefined : i < at ? "done" : i === at ? "running" : "pending",
            }))}
            links={links}
            value={chosen}
            onValueChange={setChosen}
          />
          <aside aria-label={content.edit} className="border-t border-line p-4 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
            {step ? (
              <div className="flex flex-col gap-4">
                <p className="flex items-center gap-2 text-caption font-medium text-fg-muted [&_svg]:size-4">
                  {ICONS[step.kind]}
                  {content.kinds[step.kind]}
                </p>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="workflow-name">{content.name}</Label>
                  <Input id="workflow-name" ref={name} value={step.title} onChange={(event) => change({ title: event.currentTarget.value })} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="workflow-does">{content.does}</Label>
                  <Textarea id="workflow-does" rows={4} value={step.does} onChange={(event) => change({ does: event.currentTarget.value })} />
                </div>
                {step.kind === "start" ? (
                  <p className="text-caption text-fg-muted">{content.first}</p>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={testing}
                    onClick={() => {
                      const before = steps[steps.indexOf(step) - 1];
                      setSteps(steps.filter((item) => item !== step));
                      setChosen(before.id);
                      setAt(null);
                      setMessage(content.removed(step.title));
                      name.current?.focus();
                    }}
                  >
                    <TrashStrokeIcon aria-hidden="true" />
                    {content.remove}
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-small text-fg-muted">{content.empty}</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
