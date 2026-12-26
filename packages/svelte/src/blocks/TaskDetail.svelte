<script lang="ts">
  import { CheckCircleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Checkbox } from "@/components/ui/checkbox";
  import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
  import { DatePicker } from "@/components/ui/date-picker";
  import { InlineEdit } from "@/components/ui/inline-edit";
  import { PeoplePicker } from "@/components/ui/people-picker";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { TagInput } from "@/components/ui/tag-input";
  import { cn } from "@/lib/cn";

  const dina = { id: "dina", name: "Dina Kusuma", detail: "Design" };

  const bima = { id: "bima", name: "Bima Surya", detail: "Engineering" };

  const nadia = { id: "nadia", name: "Nadia Lestari", detail: "Marketing" };

  /** Example content: replace it with your own. */
  const content = {
    where: "Website refresh",
    name: "Task name",
    title: "Menu for small phones",
    text: "The last item is cut off below 360 pixels. Let the menu scroll, and keep the sign-up button in view.",
    done: "Mark as done",
    open: "Open again",
    steps: "Steps",
    count: (done: number, total: number) => `${done} of ${total}`,
    list: [
      { id: "scroll", label: "Let the menu scroll", done: true },
      { id: "button", label: "Keep the button at the bottom", done: true },
      { id: "test", label: "Try it on three real phones", done: false },
    ],
    reply: "Write a reply",
    people: "People",
    state: "State",
    states: { todo: "To do", doing: "In progress", review: "Review", done: "Done" },
    due: "Due",
    noDate: "No date",
    tags: "Labels",
    comments: [
      {
        id: "1",
        author: nadia,
        text: "On my phone the button sits on top of the last item.",
        time: "Yesterday",
        reactions: [{ emoji: "👀", count: 1 }],
      },
      { id: "2", author: bima, text: "Found it, the height was fixed. I will push a fix today.", time: "10:12", mine: true },
    ] as ThreadComment[],
  };

  const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" });

  /** One task in full: a name to edit in place, steps, the talk about it, and the facts on the side. */

  let now = $state("doing");
  let steps = $state.raw(content.list);
  let comments = $state.raw(content.comments);
  let due = $state.raw<Date | undefined>(new Date(2027, 0, 6));
  const done = $derived(now === "done");
</script>

<div class="w-full max-w-240 @container">
  <div class="grid overflow-hidden rounded-lg border border-line bg-bg @min-[34rem]:grid-cols-[1fr_13rem]">
    <div class="flex min-w-0 flex-col gap-6 p-5">
      <div class="flex flex-col gap-2">
        <p class="text-caption text-fg-muted">{content.where}</p>
        <h2 class="text-h5 font-semibold"><InlineEdit label={content.name} defaultValue={content.title} required /></h2>
        <p class="text-small">{content.text}</p>
        <Button size="sm" variant={done ? "secondary" : "primary"} class="mt-2 self-start" onclick={() => (now = done ? "doing" : "done")}>
          <CheckCircleStrokeIcon aria-hidden="true" />
          {done ? content.open : content.done}
        </Button>
      </div>
      <section aria-labelledby="task-steps">
        <div class="flex items-baseline justify-between gap-3">
          <h3 id="task-steps" class="text-small font-semibold">{content.steps}</h3>
          <span class="text-caption text-fg-muted tabular-nums">
            {content.count(steps.filter((step) => step.done).length, steps.length)}
          </span>
        </div>
        <ul class="mt-2 flex flex-col">
          {#each steps as step (step.id)}
            <li>
              <label class="flex cursor-pointer items-center gap-3 py-1.5 text-small">
                <Checkbox
                  checked={step.done}
                  onCheckedChange={(on) => (steps = steps.map((one) => (one.id === step.id ? { ...one, done: on === true } : one)))}
                />
                <span class={cn(step.done && "text-fg-muted line-through")}>{step.label}</span>
              </label>
            </li>
          {/each}
        </ul>
      </section>
      <CommentThread
        {comments}
        me={bima}
        labels={{ placeholder: content.reply }}
        people={[dina, bima, nadia]}
        onReply={(text) =>
          (comments = [...comments, { id: `comment-${comments.length + 1}`, author: bima, text, time: "Now", mine: true }])}
        onEdit={(id, text) => (comments = comments.map((one) => (one.id === id ? { ...one, text, edited: true } : one)))}
        onDelete={(id) => (comments = comments.filter((one) => one.id !== id))}
        onReact={(id, reactions) => (comments = comments.map((one) => (one.id === id ? { ...one, reactions } : one)))}
      />
    </div>
    <div class="flex flex-col gap-4 border-t border-line bg-surface p-5 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
      <div class="flex flex-col gap-1.5">
        <p class="text-caption font-medium text-fg-muted">{content.state}</p>
        <Select bind:value={now}>
          <SelectTrigger aria-label={content.state}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {#each Object.entries(content.states) as [id, label] (id)}
              <SelectItem value={id}>
                {label}
              </SelectItem>
            {/each}
          </SelectContent>
        </Select>
      </div>
      <div class="flex flex-col gap-1.5">
        <p class="text-caption font-medium text-fg-muted">{content.people}</p>
        <PeoplePicker aria-label={content.people} people={[dina, bima, nadia]} defaultValue={["bima"]} />
      </div>
      <div class="flex flex-col gap-1.5">
        <p class="text-caption font-medium text-fg-muted">{content.due}</p>
        <DatePicker bind:value={due} aria-label={content.due} placeholder={content.noDate} format={day.format} />
      </div>
      <div class="flex flex-col gap-1.5">
        <p class="text-caption font-medium text-fg-muted">{content.tags}</p>
        <TagInput aria-label={content.tags} defaultValue={["Code", "Phone"]} />
      </div>
    </div>
  </div>
</div>
