<script lang="ts">
  import {
    CreditCardStrokeIcon,
    LifebuoyStrokeIcon,
    MagnifyingStrokeIcon,
    PlugStrokeIcon,
    RocketStrokeIcon,
    ShieldCheckStrokeIcon,
    UsersStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Input } from "@/components/ui/input";
  import { Link } from "@/components/ui/link";

  /** Example content: replace it with your own. */
  const content = {
    title: "How can we help?",
    search: "Search the help center",
    topics: [
      { title: "Getting started", text: "Set up your workspace and first project." },
      { title: "Your team", text: "Invite people and choose what they can do." },
      { title: "Billing", text: "Plans, invoices and payment methods." },
      { title: "Security", text: "Passkeys, sessions and two-step sign-in." },
      { title: "Connections", text: "Link the tools you already use." },
      { title: "Something is wrong", text: "Fix the most common problems." },
    ],
    popular: "Popular articles",
    articles: [
      "Invite people to your workspace",
      "Change your plan",
      "Sign in with a passkey",
      "Export your data",
      "Cancel a subscription",
    ],
    results: (count: number, text: string) => (count ? `${count} for “${text}”` : `Nothing for “${text}”. Try another word, or ask us.`),
    contact: "Still stuck?",
    contactText: "A person answers within one working day.",
    ask: "Contact support",
  } as const;

  const ICONS = [RocketStrokeIcon, UsersStrokeIcon, CreditCardStrokeIcon, ShieldCheckStrokeIcon, PlugStrokeIcon, LifebuoyStrokeIcon];

  /** Search first, then topics, popular articles and a way to reach a person. Results follow what people type. */

  let text = $state("");
  const query = $derived(text.trim().toLowerCase());
  const articles = $derived(content.articles.filter((article) => article.toLowerCase().includes(query)));
</script>

<div class="flex w-full max-w-200 flex-col gap-8 @container">
  <div class="flex flex-col items-center gap-4 text-center">
    <h2 class="text-h2 font-semibold">{content.title}</h2>
    <div class="relative w-full max-w-120">
      <MagnifyingStrokeIcon
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
      /><Input
        type="search"
        aria-label={content.search}
        placeholder={content.search}
        value={text}
        oninput={(event) => (text = event.currentTarget.value)}
        class="pl-9"
      />
    </div>
  </div>
  {#if !query}
    <ul class="grid gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
      {#each content.topics as topic, i (topic.title)}
        {@const Icon = ICONS[i]}
        <li>
          <a href="#" class="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
            <Icon aria-hidden="true" class="mb-2 size-5 text-link" />
            <span class="text-small font-semibold">{topic.title}</span>
            <span class="text-caption text-fg-muted">{topic.text}</span>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
  <section aria-labelledby="help-popular">
    <h3 id="help-popular" class={query ? "sr-only" : "text-body font-semibold"}>{content.popular}</h3>
    <p role="status" class="text-small text-fg-muted empty:hidden">{query ? content.results(articles.length, text.trim()) : null}</p>
    <ul class="mt-2 divide-y divide-line">
      {#each articles as article (article)}
        <li class="py-3 text-small">
          <Link href="#">
            {article}
          </Link>
        </li>
      {/each}
    </ul>
  </section>
  <div class="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted p-5">
    <div>
      <h3 class="text-body font-semibold">{content.contact}</h3>
      <p class="text-small text-fg-muted">{content.contactText}</p>
    </div>
    <Button variant="secondary">
      {content.ask}
    </Button>
  </div>
</div>
