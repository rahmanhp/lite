<script lang="ts">
  import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
  import { Button } from "@/components/ui/button";
  import { Gantt, type GanttTask } from "@/components/ui/gantt";

  /** Example content: replace it with your own. */
  const content = {
    title: "Spring campaign",
    lead: "Drag a bar to move it, or its end to give it more time.",
    goal: "2027-02-26",
    onTime: "It fits",
    onTimeText: (days: number) =>
      days === 0
        ? "The plan ends on the day you promised, 26 February."
        : `The plan ends ${days === 1 ? "1 day" : `${days} days`} before 26 February.`,
    late: "This plan is late",
    lateText: (days: number) => `The last task ends ${days === 1 ? "1 day" : `${days} days`} after 26 February.`,
    reset: "Undo changes",
    today: "2027-01-14",
    tasks: [
      { id: "talks", name: "Talk to customers", start: "2027-01-04", end: "2027-01-08", progress: 100, tone: "green", group: "Prepare" },
      {
        id: "idea",
        name: "Agree on the idea",
        start: "2027-01-11",
        end: "2027-01-15",
        progress: 60,
        tone: "blue",
        after: ["talks"],
        group: "Prepare",
      },
      { id: "texts", name: "Write the texts", start: "2027-01-18", end: "2027-01-29", tone: "blue", after: ["idea"], group: "Make" },
      { id: "pictures", name: "Take the pictures", start: "2027-01-25", end: "2027-02-05", tone: "blue", after: ["idea"], group: "Make" },
      {
        id: "page",
        name: "Build the page",
        start: "2027-02-08",
        end: "2027-02-19",
        tone: "blue",
        after: ["texts", "pictures"],
        group: "Make",
      },
      {
        id: "start",
        name: "Start",
        start: "2027-02-24",
        end: "2027-02-24",
        tone: "red",
        milestone: true,
        after: ["page"],
        group: "Go live",
      },
    ] as GanttTask[],
  };

  const DAY = 86_400_000;

  /** The plan of a project over time. Moving a task tells at once if the promised date still holds. */

  let tasks = $state.raw(content.tasks);
  const end = $derived(Math.max(...tasks.map((task) => Date.parse(task.end))));
  const spare = $derived(Math.round((Date.parse(content.goal) - end) / DAY));
</script>

<div class="flex w-full max-w-300 flex-col gap-4">
  <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="text-h4 font-semibold">{content.title}</h2>
      <p class="text-small text-fg-muted">{content.lead}</p>
    </div>
    {#if tasks !== content.tasks}
      <Button size="sm" variant="secondary" onclick={() => (tasks = content.tasks)}>
        {content.reset}
      </Button>
    {/if}
  </div>
  <Alert tone={spare < 0 ? "warning" : "success"} role="status">
    <AlertTitle>
      {spare < 0 ? content.late : content.onTime}
    </AlertTitle>
    <AlertDescription>
      {spare < 0 ? content.lateText(-spare) : content.onTimeText(spare)}
    </AlertDescription>
  </Alert>
  <Gantt bind:tasks today={content.today} />
</div>
