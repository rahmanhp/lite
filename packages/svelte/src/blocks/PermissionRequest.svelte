<script lang="ts">
  import { BellStrokeIcon, CameraStrokeIcon, CheckCircleStrokeIcon, LocationStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";

  /** Example content: replace it with your own. */
  const content = {
    title: "Before you start",
    lead: "Allow only what you need. You can change this later in Settings.",
    allow: "Allow",
    allowed: "Allowed",
    label: (name: string) => `Allow ${name.toLowerCase()}`,
    permissions: [
      { name: "Notifications", text: "Hear about replies and due dates. No marketing." },
      { name: "Camera", text: "Scan a document straight into a project." },
      { name: "Location", text: "Find meeting rooms near you, only while the app is open." },
    ],
    later: "Not now",
    next: "Continue",
  } as const;

  const ICONS = [BellStrokeIcon, CameraStrokeIcon, LocationStrokeIcon];

  /** Why each permission helps, before the system asks. Every one is optional, and people can go on without them. */

  let allowed = $state.raw<string[]>([]);
</script>

<Card class="w-full max-w-120 gap-5 p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <ul class="flex flex-col gap-4">
    {#each content.permissions as permission, i (permission.name)}
      {@const Icon = ICONS[i]}
      {@const on = allowed.includes(permission.name)}
      <li class="flex items-center gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-link">
          <Icon aria-hidden="true" class="size-5" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-small font-medium">{permission.name}</p>
          <p class="text-caption text-fg-muted">{permission.text}</p>
        </div>
        <!-- Call the browser here, such as `Notification.requestPermission()`, and keep its answer. -->
        <Button
          size="sm"
          variant={on ? "ghost" : "secondary"}
          aria-label={content.label(permission.name)}
          aria-pressed={on}
          class={on ? "text-success" : undefined}
          onclick={() => (allowed = on ? allowed.filter((name) => name !== permission.name) : [...allowed, permission.name])}
        >
          {#if on}
            <CheckCircleStrokeIcon aria-hidden="true" />
          {/if}
          {on ? content.allowed : content.allow}
        </Button>
      </li>
    {/each}
  </ul>
  <Button class="w-full" variant={allowed.length > 0 ? "primary" : "ghost"}>
    {allowed.length > 0 ? content.next : content.later}
  </Button>
</Card>
