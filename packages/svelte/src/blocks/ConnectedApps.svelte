<script lang="ts">
  import { CalendarStrokeIcon, ChatCircleStrokeIcon, CloudStrokeIcon, GitBranchStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";

  /** Example content: replace it with your own. */
  const content = {
    title: "Connected apps",
    lead: "Bring your other tools in. You can disconnect them at any time.",
    connected: "Connected",
    connect: "Connect",
    disconnect: "Disconnect",
    label: (action: string, app: string) => `${action} ${app}`,
    on: (app: string) => `${app} is connected.`,
    off: (app: string) => `${app} is disconnected.`,
    apps: [
      { name: "Calendar", text: "Shows due dates next to your events.", on: true },
      { name: "Team chat", text: "Posts updates to a channel you choose.", on: true },
      { name: "Cloud storage", text: "Attaches files without uploading them again.", on: false },
      { name: "Code host", text: "Links branches and changes to tasks.", on: false },
    ],
  } as const;

  const ICONS = [CalendarStrokeIcon, ChatCircleStrokeIcon, CloudStrokeIcon, GitBranchStrokeIcon];

  /** The apps you can link, what each one does, and whether it is on. Use logos from Lite Logos for real apps. */

  let on = $state.raw<boolean[]>(content.apps.map((app) => app.on));
  let message = $state("");
</script>

<Card class="w-full max-w-160 gap-4 p-4 sm:p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <ul class="divide-y divide-line">
    {#each content.apps as app, i (app.name)}
      {@const Icon = ICONS[i]}
      {@const action = on[i] ? content.disconnect : content.connect}
      <li class="flex items-center gap-3 py-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-md border border-line text-fg-muted">
          <Icon aria-hidden="true" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-2 text-small font-medium">
            {app.name}
            {#if on[i]}
              <Badge variant="success">
                {content.connected}
              </Badge>
            {/if}
          </p>
          <p class="text-caption text-fg-muted">{app.text}</p>
        </div>
        <Button
          size="sm"
          variant={on[i] ? "ghost" : "secondary"}
          aria-label={content.label(action, app.name)}
          onclick={() => {
            message = on[i] ? content.off(app.name) : content.on(app.name);
            on = on.map((value, at) => (at === i ? !value : value));
          }}
        >
          {action}
        </Button>
      </li>
    {/each}
  </ul>
  <p role="status" class="sr-only">{message}</p>
</Card>
