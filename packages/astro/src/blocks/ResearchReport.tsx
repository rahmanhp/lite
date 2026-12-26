/** @jsxImportSource preact */
import { fileTextStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { ArtifactPanel } from "@/components/ui/artifact-panel/preact";
import { Button } from "@/components/ui/button/preact";
import { Message } from "@/components/ui/message/preact";
import { Plan } from "@/components/ui/plan/preact";
import { SourceMark, Sources } from "@/components/ui/sources/preact";
import type { Source } from "@/components/ui/sources/sources";
import { TaskList } from "@/components/ui/task-list/preact";
import { createIcon } from "@/lib/icon";

const FileTextStrokeIcon = createIcon(fileTextStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  question: "Should our shop offer same-day delivery in Jakarta?",
  plan: {
    title: "Same-day delivery in Jakarta",
    summary: "I will look at what people expect, what it costs and what similar shops learned.",
    note: "About 5 minutes",
    steps: [
      { id: "demand", title: "Find out how many people want it", details: "Surveys from 2025 and 2026" },
      { id: "cost", title: "Compare the cost of three couriers", details: "Price lists, up to 5 kg" },
      { id: "shops", title: "Read how four similar shops did it" },
      { id: "write", title: "Write a report with advice" },
    ],
  },
  stop: "Stop",
  again: "Ask again",
  report: {
    title: "Same-day delivery in Jakarta",
    type: "Report, 3 sources",
    advice: "Start small: offer it for orders before noon, inside the city, for a fee.",
    parts: [
      {
        title: "People want it, but not for everything",
        text: "Four in ten buyers used same-day delivery last year, mostly for gifts and things they ran out of.",
        source: 0,
      },
      { title: "The cost is the same up to 10 km", text: "All three couriers charge one price inside the city. Farther out it doubles.", source: 1 },
      { title: "A clear last hour prevents complaints", text: "Shops that showed “order before 12:00” next to the button had half as many late orders.", source: 2 },
    ],
  },
  sources: [
    { title: "Online shopping survey 2026", address: "survey.example.com" },
    { title: "Courier price lists", address: "couriers.example.com" },
    { title: "What four shops learned", address: "shops.example.com" },
  ] as Source[],
};
/** Research in three moments: a plan to agree on, the work while it runs, and a report with a source for every claim. */
export function ResearchReport() {
  const [stage, setStage] = useState<"plan" | "work" | "report">("plan");
  const [step, setStep] = useState(0);
  const { plan, report, sources } = content;
  const total = plan.steps.length;

  // The example plays the work. Update the tasks from your model here instead.
  useEffect(() => {
    if (stage !== "work") return;
    const timer = setTimeout(() => (step + 1 < total ? setStep(step + 1) : setStage("report")), 1400);
    return () => clearTimeout(timer);
  }, [stage, step, total]);

  const reset = () => {
    setStage("plan");
    setStep(0);
  };
  return (
    <div className="flex w-full max-w-160 flex-col gap-5">
      <Message from="user">{content.question}</Message>
      {stage === "plan" && (
        <Plan title={plan.title} summary={plan.summary} note={plan.note} steps={plan.steps} onStart={() => setStage("work")} />
      )}
      {stage === "work" && (
        <div className="flex flex-col items-start gap-3">
          <TaskList
            title={plan.title}
            tasks={plan.steps.map((task, i) => ({
              id: task.id,
              title: task.title,
              details: i === step ? task.details : undefined,
              status: i < step ? "done" : i === step ? "running" : "pending",
            }))}
          />
          <Button size="sm" variant="secondary" autoFocus onClick={reset}>
            {content.stop}
          </Button>
        </div>
      )}
      {stage === "report" && (
        <>
          <div className="h-120">
            <ArtifactPanel
              title={report.title}
              type={report.type}
              icon={<FileTextStrokeIcon />}
              onDownload={() => undefined}
              preview={
                <article className="flex flex-col gap-5 p-5 sm:p-6">
                  <h2 className="text-h4 font-semibold">{report.title}</h2>
                  <p className="rounded-lg bg-primary-subtle p-4 text-small font-medium">{report.advice}</p>
                  {report.parts.map((part) => (
                    <section key={part.title} className="flex flex-col gap-1">
                      <h3 className="text-small font-semibold">{part.title}</h3>
                      <p className="text-small text-fg-muted">
                        {part.text} <SourceMark source={sources[part.source]} number={part.source + 1} />
                      </p>
                    </section>
                  ))}
                </article>
              }
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Sources items={sources} />
            <Button size="sm" variant="ghost" onClick={reset}>
              {content.again}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
