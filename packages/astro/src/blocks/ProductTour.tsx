/** @jsxImportSource preact */
import { chartLineStrokeIcon, plusStrokeIcon, usersStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Coachmark } from "@/components/ui/coachmark/preact";
import { createIcon } from "@/lib/icon";

const UsersStrokeIcon = createIcon(usersStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);
const ChartLineStrokeIcon = createIcon(chartLineStrokeIcon);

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
    { target: "#product-tour-report", title: "Read it on Monday", description: "The report sums up the week, so you can skip the status meeting." },
  ],
};
/** A short tour on top of the real screen. It starts when people ask for it, and they can leave at any stop. */
export function ProductTour() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="flex w-full max-w-200 flex-col gap-4 @container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <div className="flex gap-2">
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
      <div className="grid gap-4 @min-[34rem]:grid-cols-2">
        {content.projects.map((project) => (
          <Card key={project.name} className="gap-1">
            <h3 className="text-body font-semibold">{project.name}</h3>
            <p className="text-small text-fg-muted">{project.text}</p>
          </Card>
        ))}
      </div>
      <Card id="product-tour-report" className="flex-row flex-wrap items-center gap-3">
        <ChartLineStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
        <div className="min-w-0 flex-1">
          <h3 className="text-small font-semibold">{content.report}</h3>
          <p className="text-caption text-fg-muted">{content.reportText}</p>
        </div>
        <Button size="sm" variant="ghost">
          {content.open}
        </Button>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted p-4">
        <p role="status" className="text-small">
          {done ? content.done : content.help}
        </p>
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          {done ? content.again : content.start}
        </Button>
      </div>
      <Coachmark open={open} onOpenChange={setOpen} onComplete={() => setDone(true)} steps={content.steps} />
    </div>
  );
}
