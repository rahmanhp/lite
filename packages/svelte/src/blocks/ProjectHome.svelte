<script lang="ts">
  import { CheckCircleStrokeIcon, FileStrokeIcon, FolderStrokeIcon, PaperclipStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { ActivityFeed } from "@/components/ui/activity-feed";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { PageHeader } from "@/components/ui/page-header";
  import { PresenceBar } from "@/components/ui/presence-bar";
  import { Progress } from "@/components/ui/progress";
  import { Timeline, TimelineItem } from "@/components/ui/timeline";

  const dina = { id: "dina", name: "Dina Kusuma" };

  const bima = { id: "bima", name: "Bima Surya" };

  const nadia = { id: "nadia", name: "Nadia Lestari" };

  /** Example content: replace it with your own. */
  const content = {
    title: "Website refresh",
    about: "A faster site with one clear path to a sign-up. Live on 16 January.",
    state: "On track",
    add: "New task",
    progress: "12 of 18 tasks done",
    done: 67,
    steps: "Milestones",
    milestones: [
      { title: "Design agreed", time: "4 Dec", state: "done" },
      { title: "First version to click", time: "18 Dec", state: "done" },
      { title: "Tests with customers", time: "8 Jan", state: "current", text: "Five people, 30 minutes each." },
      { title: "Go live", time: "16 Jan", state: "upcoming" },
    ] as const,
    activity: "What is new",
    files: "Files",
    allFiles: "All files",
    list: [
      { name: "Design", detail: "14 files", folder: true },
      { name: "Texts, final.txt", detail: "18 KB" },
      { name: "Test plan.pdf", detail: "240 KB" },
    ],
    people: [
      { ...dina, you: true, color: "blue", state: "active" },
      { ...bima, color: "green", state: "active" },
      { ...nadia, color: "amber", state: "idle" },
    ] as const,
  };

  const ACTIVITY = [
    { id: "1", person: bima, action: "finished Menu for small phones", time: "20 min ago", icon: finished, tone: "green", unread: true },
    { id: "2", person: nadia, action: "added Test plan.pdf", time: "2 hours ago", icon: attached, tone: "blue" },
    { id: "3", person: dina, action: "moved the launch to 16 January", time: "Yesterday" },
  ] as const;

  /** The first page of a project: how far it is, what comes next, what changed, and the files people ask for. */
</script>

{#snippet finished()}
  <CheckCircleStrokeIcon />
{/snippet}

{#snippet attached()}
  <PaperclipStrokeIcon />
{/snippet}

<div class="flex w-full max-w-240 flex-col gap-4 @container">
  <PageHeader as="h2" title={content.title} description={content.about}>
    {#snippet status()}
      <Badge variant="success">
        {content.state}
      </Badge>
    {/snippet}
    {#snippet actions()}
      <PresenceBar people={[...content.people]} />
      <Button>
        <PlusStrokeIcon aria-hidden="true" />
        {content.add}
      </Button>
    {/snippet}
  </PageHeader>
  <Card>
    <Progress label={content.progress} value={content.done} />
  </Card>
  <div class="grid items-start gap-4 @md:grid-cols-2">
    <Card>
      <h3 class="text-small font-semibold">{content.steps}</h3>
      <Timeline>
        {#each content.milestones as step (step.title)}
          <TimelineItem title={step.title} time={step.time} state={step.state} tone="blue" text={"text" in step ? step.text : undefined} />
        {/each}
      </Timeline>
    </Card>
    <div class="flex flex-col gap-4">
      <Card>
        <h3 class="text-small font-semibold">{content.activity}</h3>
        <ActivityFeed items={ACTIVITY.map((item) => ({ ...item }))} />
      </Card>
      <Card class="gap-2">
        <div class="flex items-center justify-between gap-3">
          <h3 class="text-small font-semibold">{content.files}</h3>
          <Button size="sm" variant="ghost" class="-mr-3">
            {content.allFiles}
          </Button>
        </div>
        <ul class="divide-y divide-line">
          {#each content.list as file (file.name)}
            <li>
              <a href="#" class="flex items-center gap-3 rounded-sm py-2.5 text-small transition-colors hover:text-link">
                {#if file.folder}
                  <FolderStrokeIcon aria-hidden="true" class="size-5 text-fg-muted" />
                {:else}
                  <FileStrokeIcon aria-hidden="true" class="size-5 text-fg-muted" />
                {/if}
                <span class="min-w-0 flex-1 truncate font-medium">
                  {file.name}
                </span>
                <span class="text-caption text-fg-muted">{file.detail}</span>
              </a>
            </li>
          {/each}
        </ul>
      </Card>
    </div>
  </div>
</div>
