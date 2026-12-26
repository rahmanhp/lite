<script lang="ts">
  import { takeFocus } from "@/lib/focus";
  import { Button } from "@/components/ui/button";
  import { Label } from "@/components/ui/label";
  import { Link } from "@/components/ui/link";
  import { Switch } from "@/components/ui/switch";

  /** Example content: replace it with your own. */
  const content = {
    title: "Cookies on this site",
    lead: "We need a few to keep you signed in. The rest are up to you.",
    policy: "Read the cookie policy",
    choose: "Choose",
    reject: "Only needed",
    accept: "Accept all",
    save: "Save choice",
    kinds: [
      { id: "needed", name: "Needed", text: "Sign-in, security and your language. Always on." },
      { id: "numbers", name: "Statistics", text: "Which pages people use, without names." },
      { id: "ads", name: "Marketing", text: "Remember which ad brought you here." },
    ],
    saved: "Your choice is saved.",
    change: "Change cookies",
  } as const;

  /** A cookie notice where saying no is as easy as saying yes, and each kind can be chosen on its own. */

  let open = $state(true);
  let choosing = $state(false);
  let on = $state.raw<readonly string[]>(["needed"]);
  // Keep `on` in a cookie of your own, and load the other scripts only after this.
  const save = (kinds: readonly string[]) => {
    on = kinds;
    open = false;
    choosing = false;
  };
</script>

{#if !open}
  <div class="flex flex-wrap items-center gap-3 text-small">
    <p role="status">{content.saved}</p>
    <Button size="sm" variant="secondary" {@attach takeFocus} onclick={() => (open = true)}>
      {content.change}
    </Button>
  </div>
{:else}
  <section aria-labelledby="cookie-title" class="w-full max-w-130 rounded-lg border border-line bg-bg p-5 shadow-lg">
    <h2 id="cookie-title" class="text-body font-semibold">{content.title}</h2>
    <p class="mt-1 text-small text-fg-muted">
      {content.lead}
      <Link href="#">
        {content.policy}
      </Link>
    </p>
    {#if choosing}
      <ul class="mt-4 divide-y divide-line border-y border-line">
        {#each content.kinds as kind (kind.id)}
          <li class="flex items-center justify-between gap-4 py-3">
            <div>
              <Label for={`cookie-${kind.id}`}>
                {kind.name}
              </Label>
              <p id={`cookie-${kind.id}-text`} class="text-caption text-fg-muted">{kind.text}</p>
            </div>
            <Switch
              id={`cookie-${kind.id}`}
              aria-describedby={`cookie-${kind.id}-text`}
              disabled={kind.id === "needed"}
              checked={on.includes(kind.id)}
              onCheckedChange={(checked) => (on = checked ? [...on, kind.id] : on.filter((id) => id !== kind.id))}
            />
          </li>
        {/each}
      </ul>
    {/if}
    <div class="mt-4 flex flex-wrap gap-2">
      <Button size="sm" variant="secondary" onclick={() => save(content.kinds.map((kind) => kind.id))}>
        {content.accept}
      </Button>
      <Button size="sm" variant="secondary" onclick={() => save(["needed"])}>
        {content.reject}
      </Button>
      <!-- One button for both, so it keeps the focus. -->
      <Button
        size="sm"
        variant={choosing ? undefined : "ghost"}
        aria-expanded={choosing ? undefined : false}
        onclick={() => (choosing ? save(on) : (choosing = true))}
      >
        {choosing ? content.save : content.choose}
      </Button>
    </div>
  </section>
{/if}
