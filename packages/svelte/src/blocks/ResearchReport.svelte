<script lang="ts">
  import { FileTextStrokeIcon } from "@liteds/icons-svelte";
  import { takeFocus } from "@/lib/focus";
  import { ArtifactPanel } from "@/components/ui/artifact-panel";
  import { Button } from "@/components/ui/button";
  import { Message } from "@/components/ui/message";
  import { Plan } from "@/components/ui/plan";
  import { type Source, SourceMark, Sources } from "@/components/ui/sources";
  import { TaskList } from "@/components/ui/task-list";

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

  let stage = $state<"plan" | "work" | "report">("plan");
  let step = $state(0);
  const { plan, report, sources } = content;
  const total = plan.steps.length;
  // The example plays the work. Update the tasks from your model here instead.
  $effect(() => {
    if (stage !== "work") return;
    const timer = setTimeout(() => (step + 1 < total ? (step = step + 1) : (stage = "report")), 1400);
    return () => clearTimeout(timer);
  });
  const reset = () => {
    stage = "plan";
    step = 0;
  };
</script>

<div class="flex w-full max-w-160 flex-col gap-5">
  <Message from="user" text={content.question} />
  {#if stage === "plan"}
    <Plan title={plan.title} summary={plan.summary} note={plan.note} steps={plan.steps} onStart={() => (stage = "work")} />
  {/if}
  {#if stage === "work"}
    <div class="flex flex-col items-start gap-3">
      <TaskList
        title={plan.title}
        tasks={plan.steps.map((task, i) => ({
          id: task.id,
          title: task.title,
          details: i === step ? task.details : undefined,
          status: i < step ? "done" : i === step ? "running" : "pending",
        }))}
      />
      <Button size="sm" variant="secondary" {@attach takeFocus} onclick={reset}>
        {content.stop}
      </Button>
    </div>
  {/if}
  {#if stage === "report"}
    <div class="h-120">
      <ArtifactPanel title={report.title} type={report.type} onDownload={() => undefined}>
        {#snippet icon()}
          <FileTextStrokeIcon />
        {/snippet}
        {#snippet preview()}
          <article class="flex flex-col gap-5 p-5 sm:p-6">
            <h2 class="text-h4 font-semibold">{report.title}</h2>
            <p class="rounded-lg bg-primary-subtle p-4 text-small font-medium">{report.advice}</p>
            {#each report.parts as part (part.title)}
              <section class="flex flex-col gap-1">
                <h3 class="text-small font-semibold">{part.title}</h3>
                <p class="text-small text-fg-muted">{part.text} <SourceMark source={sources[part.source]} number={part.source + 1} /></p>
              </section>
            {/each}
          </article>
        {/snippet}
      </ArtifactPanel>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <Sources items={sources} />
      <Button size="sm" variant="ghost" onclick={reset}>
        {content.again}
      </Button>
    </div>
  {/if}
</div>
