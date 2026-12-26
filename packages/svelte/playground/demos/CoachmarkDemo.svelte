<script lang="ts">
  import { TOUR } from "./live-navigation";
  import Status from "./Status.svelte";
  import { MagnifyingStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Coachmark } from "@/components/ui/coachmark";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let open = $state(false);
  let done = $state(false);
  const t = c.coachmark;
</script>

<div class="flex w-full max-w-140 flex-col items-center gap-4">
  <div class="flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4">
    <div class="flex items-center justify-between gap-2">
      <p class="text-body font-medium text-fg">{t.title}</p>
      <span class="flex gap-2">
        <Button id="tour-search" variant="secondary" size="sm" aria-label={t.search}>
          <MagnifyingStrokeIcon aria-hidden="true" />
        </Button>
        <Button id="tour-create" size="sm">
          {t.create}
        </Button>
      </span>
    </div>
    <span aria-hidden="true" class="h-16 rounded-md bg-muted"></span>
    <Button id="tour-members" variant="secondary" size="sm" class="self-start">
      <UsersStrokeIcon aria-hidden="true" />
      {t.members}
    </Button>
  </div>
  <Button
    variant="secondary"
    onclick={() => {
      done = false;
      open = true;
    }}
  >
    {t.start}
  </Button>
  <Status>
    {#if done}
      {t.done}
    {/if}
  </Status>
  <Coachmark bind:open onComplete={() => (done = true)} steps={t.steps.map((step, i) => ({ ...step, target: TOUR[i] }))} />
</div>
