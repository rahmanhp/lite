<script lang="ts">
  import { CheckCircleStrokeIcon } from "@liteds/icons-svelte";
  import { Approval } from "@/components/ui/approval";
  import { Badge } from "@/components/ui/badge";
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

  type Answer = "once" | "always" | "denied";

  /** Example content: replace it with your own. */
  const content = {
    title: "Waiting for your yes",
    lead: "Agents stop here before they do something that others will see or that costs money.",
    views: "Requests",
    waiting: "Waiting",
    answered: "Answered",
    empty: "Nothing waits for you",
    emptyText: "Agents go on with their work and ask here when they need you.",
    none: "Your answers will be listed here.",
    results: { once: "Allowed once, just now", always: "Allowed from now on", denied: "Not allowed. The agent was told." },
    requests: [
      {
        id: "email",
        agent: "Inbox helper",
        time: "2 minutes ago",
        title: "Send this email to Bima Surya?",
        details: "It cannot be taken back after sending.",
        preview: "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana",
        always: true,
      },
      {
        id: "pay",
        agent: "Bookkeeper",
        time: "20 minutes ago",
        title: "Pay invoice 1042?",
        details: "Rp4.200.000 to Studio Biru, from the main account.",
        preview: "Matches order 318 from 2 December. Due tomorrow.",
        always: false,
      },
      {
        id: "delete",
        agent: "Customer list",
        time: "Yesterday",
        title: "Merge 12 double contacts?",
        details: "You can undo it for 30 days.",
        preview: "Same email address, different spelling of the name. The newest entry stays.",
        always: true,
      },
    ],
  };

  /** Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send. */

  let answers = $state.raw<Record<string, Answer>>({});
  const waiting = $derived(content.requests.filter((request) => !answers[request.id]));
  const answered = $derived(content.requests.filter((request) => answers[request.id]));
</script>

{#snippet card(request: (typeof content.requests)[number])}
  {@const answer = answers[request.id]}
  <li class="flex flex-col gap-2">
    <p class="flex items-center justify-between gap-3 text-caption text-fg-muted">
      <span class="font-medium text-fg">{request.agent}</span>
      {request.time}
    </p>
    <div class="flex flex-col">
      <blockquote class="rounded-t-lg border border-b-0 border-line bg-muted p-4 text-small text-fg-muted">{request.preview}</blockquote>
      <Approval
        class="rounded-t-none"
        title={request.title}
        details={request.details}
        allowAlways={request.always}
        status={!answer ? "waiting" : answer === "denied" ? "denied" : "approved"}
        result={answer && content.results[answer]}
        onAllow={(scope) => (answers = { ...answers, [request.id]: scope })}
        onDeny={() => (answers = { ...answers, [request.id]: "denied" })}
      />
    </div>
  </li>
{/snippet}

<div class="w-full max-w-160">
  <h2 class="text-h4 font-semibold">{content.title}</h2>
  <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
  <Tabs defaultValue="waiting" class="mt-5">
    <TabsList aria-label={content.views}>
      <TabsTrigger value="waiting">
        {content.waiting}
        {" "}
        <Badge class="ml-2">
          {waiting.length}
        </Badge>
      </TabsTrigger>
      <TabsTrigger value="answered">
        {content.answered}
        {" "}
        <Badge variant="secondary" class="ml-2">
          {answered.length}
        </Badge>
      </TabsTrigger>
    </TabsList>
    <TabsContent value="waiting">
      {#if waiting.length > 0}
        <ul role="list" class="flex flex-col gap-6">
          {#each waiting as request (request.id)}{@render card(request)}{/each}
        </ul>
      {:else}
        <div role="status" class="flex flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-12 text-center">
          <CheckCircleStrokeIcon aria-hidden="true" class="size-8 text-success" />
          <p class="text-small font-semibold">{content.empty}</p>
          <p class="text-small text-fg-muted">{content.emptyText}</p>
        </div>
      {/if}
    </TabsContent>
    <TabsContent value="answered">
      {#if answered.length > 0}
        <ul role="list" class="flex flex-col gap-6">
          {#each answered as request (request.id)}{@render card(request)}{/each}
        </ul>
      {:else}
        <p class="rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{content.none}</p>
      {/if}
    </TabsContent>
  </Tabs>
</div>
