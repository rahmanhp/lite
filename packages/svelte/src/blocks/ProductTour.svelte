<script lang="ts">
  import { ChartLineStrokeIcon, PlusStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Coachmark } from "@/components/ui/coachmark";

  /** Example content: replace it with your own. */
  const content = {
    title: "Projects",
    invite: "Invite",
    create: "New project",
    report: "Weekly report",
    reportText: "Sent every Monday at 9:00",
    open: "Open",
    projects: [
      { name: "Website refresh", text: "12 of 18 tasks done" },
      { name: "Spring campaign", text: "3 of 9 tasks done" },
    ],
    help: "New here? Three stops, less than a minute.",
    start: "Take the tour",
    again: "Take it again",
    done: "That is all. Start with a project of your own.",
    steps: [
      { target: "#product-tour-create", title: "Start here", description: "A project holds the tasks, files and people of one goal." },
      { target: "#product-tour-invite", title: "Bring your team", description: "People you invite see only the projects you share." },
      {
        target: "#product-tour-report",
        title: "Read it on Monday",
        description: "The report sums up the week, so you can skip the status meeting.",
      },
    ],
  };

  /** A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop. */

  let open = $state(false);
  let done = $state(false);
</script>

<div class="flex w-full max-w-200 flex-col gap-4 @container">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <div class="flex gap-2">
      <Button id="product-tour-invite" size="sm" variant="secondary">
        <UsersStrokeIcon aria-hidden="true" />
        {content.invite}
      </Button>
      <Button id="product-tour-create" size="sm">
        <PlusStrokeIcon aria-hidden="true" />
        {content.create}
      </Button>
    </div>
  </div>
  <div class="grid gap-4 @min-[34rem]:grid-cols-2">
    {#each content.projects as project (project.name)}
      <Card class="gap-1">
        <h3 class="text-body font-semibold">{project.name}</h3>
        <p class="text-small text-fg-muted">{project.text}</p>
      </Card>
    {/each}
  </div>
  <Card id="product-tour-report" class="flex-row flex-wrap items-center gap-3">
    <ChartLineStrokeIcon aria-hidden="true" class="size-5 shrink-0 text-fg-muted" />
    <div class="min-w-0 flex-1">
      <h3 class="text-small font-semibold">{content.report}</h3>
      <p class="text-caption text-fg-muted">{content.reportText}</p>
    </div>
    <Button size="sm" variant="ghost">
      {content.open}
    </Button>
  </Card>
  <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted p-4">
    <p role="status" class="text-small">{done ? content.done : content.help}</p>
    <Button size="sm" variant="secondary" onclick={() => (open = true)}>
      {done ? content.again : content.start}
    </Button>
  </div>
  <Coachmark bind:open onComplete={() => (done = true)} steps={content.steps} />
</div>
