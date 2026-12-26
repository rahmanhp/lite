<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { Link } from "@/components/ui/link";

  /** Example content: replace it with your own. */
  const content = {
    code: "404",
    title: "This page does not exist",
    text: "The link may be old or mistyped.",
    home: "Go home",
    support: "Contact support",
  } as const;

  /** A page for links that lead nowhere: what happened in plain words, and a way back. */
</script>

<div class="flex w-full flex-col items-center gap-3 py-10 text-center">
  <p class="text-display-mobile font-semibold text-fg-muted">{content.code}</p>
  <h2 class="text-h3 font-semibold">{content.title}</h2>
  <p class="text-body text-fg-muted">{content.text}</p>
  <div class="mt-2 flex flex-wrap items-center justify-center gap-4">
    <Button>
      {#snippet child({ props })}
        <a {...props} href="#">{content.home}</a>
      {/snippet}
    </Button>
    <Link href="#" class="text-small">
      {content.support}
    </Link>
  </div>
</div>
