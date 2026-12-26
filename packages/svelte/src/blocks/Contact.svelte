<script lang="ts">
  import { ChatCircleStrokeIcon, CheckCircleStrokeIcon, EnvelopeStrokeIcon, LocationStrokeIcon } from "@liteds/icons-svelte";
  import { takeFocus } from "@/lib/focus";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Link } from "@/components/ui/link";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
  import { Textarea } from "@/components/ui/textarea";

  /** Example content: replace it with your own. */
  const content = {
    title: "Talk to us",
    lead: "Tell us what you need. A person reads every message.",
    ways: [
      { title: "Email", text: "hello@example.com" },
      { title: "Chat", text: "Weekdays, 9:00 to 17:00" },
      { title: "Visit", text: "Jakarta, by appointment" },
    ],
    name: "Name",
    email: "Email",
    topic: "Topic",
    topics: { sales: "Plans and prices", support: "Help with the product", press: "Press", other: "Something else" },
    message: "Message",
    submit: "Send message",
    privacy: "We only use this to answer you.",
    privacyLink: "Privacy",
    sent: "Message sent",
    sentText: (email: string) => `We will answer at ${email} within one working day.`,
    again: "Write another one",
  } as const;

  const ICONS = [EnvelopeStrokeIcon, ChatCircleStrokeIcon, LocationStrokeIcon];

  /** Ways to get in touch beside a short form. After sending, it says when an answer comes. */

  let sent = $state("");
</script>

<div class="w-full max-w-240 @container">
  <div class="grid gap-8 @sm:grid-cols-2">
    <div>
      <h2 class="text-h2 font-semibold">{content.title}</h2>
      <p class="mt-2 text-body text-fg-muted">{content.lead}</p>
      <ul class="mt-6 flex flex-col gap-4">
        {#each content.ways as way, i (way.title)}
          {@const Icon = ICONS[i]}
          <li class="flex items-center gap-3">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link">
              <Icon aria-hidden="true" class="size-5" />
            </span>
            <div>
              <p class="text-small font-semibold">{way.title}</p>
              <p class="text-small text-fg-muted">{way.text}</p>
            </div>
          </li>
        {/each}
      </ul>
    </div>
    <Card>
      {#if sent}
        <div role="status" class="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
          <CheckCircleStrokeIcon aria-hidden="true" class="size-10 text-success" />
          <p class="text-h5 font-semibold">{content.sent}</p>
          <p class="text-small text-fg-muted">{content.sentText(sent)}</p>
          <Button size="sm" variant="ghost" class="mt-2" {@attach takeFocus} onclick={() => (sent = "")}>
            {content.again}
          </Button>
        </div>
      {:else}
        <form
          class="flex flex-col gap-4"
          onsubmit={(event) => {
            event.preventDefault();
            sent = String(new FormData(event.currentTarget).get("email"));
          }}
        >
          <div class="flex flex-col gap-1.5">
            <Label for="contact-name">
              {content.name}
            </Label>
            <Input id="contact-name" name="name" autocomplete="name" required />
          </div>
          <div class="flex flex-col gap-1.5">
            <Label for="contact-email">
              {content.email}
            </Label>
            <Input id="contact-email" name="email" type="email" autocomplete="email" required />
          </div>
          <div class="flex flex-col gap-1.5">
            <Label for="contact-topic">
              {content.topic}
            </Label>
            <Select name="topic" defaultValue="sales">
              <SelectTrigger id="contact-topic" class="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {#each Object.entries(content.topics) as [value, label] (value)}
                  <SelectItem {value}>
                    {label}
                  </SelectItem>
                {/each}
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-1.5">
            <Label for="contact-message">
              {content.message}
            </Label>
            <Textarea id="contact-message" name="message" rows={4} required />
          </div>
          <Button type="submit">
            {content.submit}
          </Button>
          <p class="text-caption text-fg-muted">
            {content.privacy}
            <Link href="#" class="text-caption">
              {content.privacyLink}
            </Link>
          </p>
        </form>
      {/if}
    </Card>
  </div>
</div>
