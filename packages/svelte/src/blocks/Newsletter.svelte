<script lang="ts">
  import { CheckCircleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Input } from "@/components/ui/input";

  /** Example content: replace it with your own. */
  const content = {
    title: "One letter a month",
    lead: "What we made, what we learned and one thing worth reading.",
    field: "Email address",
    placeholder: "you@example.com",
    submit: "Sign up",
    note: "No tracking. Leave with one click.",
    error: "Enter an email address, such as you@example.com.",
    done: (email: string) => `Almost there. We sent a link to ${email} to confirm it.`,
  } as const;

  /** Sign up for a newsletter with one field. Mistakes and the next step show right under it. */

  let email = $state("");
  let now = $state<"idle" | "error" | "done">("idle");
</script>

<section class="w-full rounded-xl border border-line bg-bg p-6 @container sm:p-8">
  <div class="grid items-center gap-6 @sm:grid-cols-2">
    <div>
      <h2 class="text-h3 font-semibold">{content.title}</h2>
      <p class="mt-1 text-small text-fg-muted">{content.lead}</p>
    </div>
    {#if now === "done"}
      <p role="status" class="flex items-start gap-2 text-small">
        <CheckCircleStrokeIcon aria-hidden="true" class="size-5 shrink-0 text-success" />
        {content.done(email.trim())}
      </p>
    {:else}
      <form
        novalidate
        onsubmit={(event) => {
          event.preventDefault();
          now = /^\S+@\S+\.\S+$/.test(email.trim()) ? "done" : "error";
        }}
      >
        <div class="flex flex-wrap gap-2">
          <Input
            type="email"
            autocomplete="email"
            aria-label={content.field}
            aria-invalid={now === "error"}
            aria-describedby="newsletter-note"
            placeholder={content.placeholder}
            value={email}
            oninput={(event) => {
              email = event.currentTarget.value;
              now = "idle";
            }}
            class="min-w-45 flex-1"
          />
          <Button type="submit">
            {content.submit}
          </Button>
        </div>
        <p
          id="newsletter-note"
          aria-live="polite"
          class={now === "error" ? "mt-2 text-caption text-danger" : "mt-2 text-caption text-fg-muted"}
        >
          {now === "error" ? content.error : content.note}
        </p>
      </form>
    {/if}
  </div>
</section>
