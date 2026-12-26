import { FileTextStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { Plan } from "@/components/ui/plan";
import { SourceMark, Sources, type Source } from "@/components/ui/sources";
import { TaskList } from "@/components/ui/task-list";
import { Text } from "@/components/ui/text";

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
      {
        title: "The cost is the same up to 10 km",
        text: "All three couriers charge one price inside the city. Farther out it doubles.",
        source: 1,
      },
      {
        title: "A clear last hour prevents complaints",
        text: "Shops that showed “order before 12:00” next to the button had half as many late orders.",
        source: 2,
      },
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
    <Box w="100%" maxW={640} gap={5}>
      <Message from="user">{content.question}</Message>
      {stage === "plan" && (
        <Plan title={plan.title} summary={plan.summary} note={plan.note} steps={plan.steps} onStart={() => setStage("work")} />
      )}
      {stage === "work" && (
        <Box align="start" gap={3}>
          <TaskList
            title={plan.title}
            tasks={plan.steps.map((task, i) => ({
              id: task.id,
              title: task.title,
              details: i === step ? task.details : undefined,
              status: i < step ? "done" : i === step ? "running" : "pending",
            }))}
          />
          <Button size="sm" variant="secondary" onPress={reset}>
            {content.stop}
          </Button>
        </Box>
      )}
      {stage === "report" && (
        <>
          <Box h={480}>
            <ArtifactPanel
              title={report.title}
              icon={<FileTextStrokeIcon />}
              onDownload={() => undefined}
              preview={
                <Box gap={5} p={5}>
                  <Text variant="h4">{report.title}</Text>
                  <Box radius="card" bg="primarySubtle" p={4}>
                    <Text variant="small" weight="medium">
                      {report.advice}
                    </Text>
                  </Box>
                  {report.parts.map((part) => (
                    <Box key={part.title} gap={1}>
                      <Text variant="small" weight="semibold" role="heading">
                        {part.title}
                      </Text>
                      <Box>
                        <Text variant="small" color="fgMuted">
                          {part.text}
                        </Text>
                        <SourceMark source={sources[part.source]} number={part.source + 1} />
                      </Box>
                    </Box>
                  ))}
                </Box>
              }
            />
          </Box>
          <Box row wrap align="center" justify="between" gap={3}>
            <Sources items={sources} />
            <Button size="sm" variant="ghost" onPress={reset}>
              {content.again}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
}
