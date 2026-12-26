<script lang="ts">
  import {
    EnvelopeStrokeIcon,
    FileTextStrokeIcon,
    PlaySolidIcon,
    PlusStrokeIcon,
    SparkleStrokeIcon,
    TrashStrokeIcon,
    WrenchStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Textarea } from "@/components/ui/textarea";
  import { WorkflowCanvas, type WorkflowLink, type WorkflowStep } from "@/components/ui/workflow-canvas";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";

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

  const ICONS: Record<Kind, RenderNode> = {
    start: start,
    model: model,
    tool: tool,
    mail: mail,
  };

  /** An automation as a drawing: pick a step to change it, add one after it, and test the whole way before turning it on. */

  let steps = $state.raw(content.steps);
  let chosen = $state<string | undefined>("sort");
  let message = $state("");
  // The step the test is at. The example plays it; follow your own run here instead.
  let at = $state<number | null>(null);
  let count = 0;
  let name = $state<HTMLInputElement | null>(null);
  const step = $derived(steps.find((item) => item.id === chosen));
  const testing = $derived(at !== null && at < steps.length);
  const total = $derived(steps.length);
  $effect(() => {
    const now = at;
    if (now === null || now >= total) return;
    const timer = setTimeout(() => {
      at = now + 1;
      if (now + 1 === total) message = content.passed;
    }, 900);
    return () => clearTimeout(timer);
  });
  const links: WorkflowLink[] = $derived(steps.slice(1).map((item, i) => ({ from: steps[i].id, to: item.id })));
  const drawn: WorkflowStep[] = $derived(
    steps.map((item, i) => ({
      id: item.id,
      title: item.title || content.fresh,
      details: content.kinds[item.kind],
      icon: ICONS[item.kind],
      status: at === null ? undefined : i < at ? "done" : i === at ? "running" : "pending",
    })),
  );
  const change = (part: Partial<Step>) => (steps = steps.map((item) => (item.id === chosen ? { ...item, ...part } : item)));
  const add = (kind: Kind) => {
    count += 1;
    const id = `step-${count}`;
    const after = step ? steps.indexOf(step) + 1 : steps.length;
    steps = [...steps.slice(0, after), { id, kind, title: content.fresh, does: "" }, ...steps.slice(after)];
    chosen = id;
    at = null;
    message = "";
  };
</script>

{#snippet start()}
  <FileTextStrokeIcon />
{/snippet}

{#snippet model()}
  <SparkleStrokeIcon />
{/snippet}

{#snippet tool()}
  <WrenchStrokeIcon />
{/snippet}

{#snippet mail()}
  <EnvelopeStrokeIcon />
{/snippet}

<div class="w-full max-w-240 @container">
  <div class="overflow-hidden rounded-lg border border-line bg-bg">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
      <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <h2 class="text-small font-semibold">{content.title}</h2>
        <p role="status" class="text-caption text-fg-muted">{testing ? content.testing : message}</p>
      </div>
      <div class="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger>
            {#snippet child({ props })}
              <Button {...props} size="sm" variant="secondary" disabled={testing}>
                <PlusStrokeIcon aria-hidden="true" />
                {content.add}
              </Button>
            {/snippet}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onCloseAutoFocus={(event) => {
              // A new step is named first.
              if (step?.title !== content.fresh) return;
              event.preventDefault();
              name?.select();
            }}
          >
            {#each ["model", "tool", "mail"] as const as kind (kind)}
              <DropdownMenuItem onSelect={() => add(kind)}>
                <Render node={ICONS[kind]} />
                {content.kinds[kind]}
              </DropdownMenuItem>
            {/each}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          size="sm"
          aria-disabled={testing || undefined}
          onclick={() => {
            if (testing) return;
            message = "";
            at = 0;
          }}
        >
          <PlaySolidIcon aria-hidden="true" />
          {content.test}
        </Button>
      </div>
    </header>
    <div class="grid @min-[34rem]:grid-cols-[1fr_16rem]">
      {#key steps.length}
        <!-- A new number of steps is shown from the start again. -->
        <WorkflowCanvas bind:value={chosen} class="h-120 rounded-none border-0" direction="down" steps={drawn} {links} />
      {/key}
      <aside aria-label={content.edit} class="border-t border-line p-4 @min-[34rem]:border-t-0 @min-[34rem]:border-l">
        {#if step}
          <div class="flex flex-col gap-4">
            <p class="flex items-center gap-2 text-caption font-medium text-fg-muted [&_svg]:size-4">
              <Render node={ICONS[step.kind]} />
              {content.kinds[step.kind]}
            </p>
            <div class="flex flex-col gap-1.5">
              <Label for="workflow-name">
                {content.name}
              </Label>
              <Input
                id="workflow-name"
                bind:ref={name}
                value={step.title}
                oninput={(event) => change({ title: event.currentTarget.value })}
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <Label for="workflow-does">
                {content.does}
              </Label>
              <Textarea id="workflow-does" rows={4} value={step.does} oninput={(event) => change({ does: event.currentTarget.value })} />
            </div>
            {#if step.kind === "start"}
              <p class="text-caption text-fg-muted">{content.first}</p>
            {:else}
              <Button
                size="sm"
                variant="secondary"
                disabled={testing}
                onclick={() => {
                  const before = steps[steps.indexOf(step) - 1];
                  const gone = step;
                  message = content.removed(gone.title);
                  chosen = before.id;
                  steps = steps.filter((item) => item !== gone);
                  at = null;
                  name?.focus();
                }}
              >
                <TrashStrokeIcon aria-hidden="true" />
                {content.remove}
              </Button>
            {/if}
          </div>
        {:else}
          <p class="text-small text-fg-muted">{content.empty}</p>
        {/if}
      </aside>
    </div>
  </div>
</div>
