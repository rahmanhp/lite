<script lang="ts">
  import { Card } from "@/components/ui/card";
  import { Checkbox } from "@/components/ui/checkbox";
  import { Label } from "@/components/ui/label";
  import { Switch } from "@/components/ui/switch";
  import { content } from "./notification-settings";
  import Hour from "./NotificationSettingsHour.svelte";

  /** Events in rows and channels in columns, with quiet hours for push. */

  let quiet = $state(true);
</script>

<Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
  <div class="flex flex-col gap-1">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.lead}</p>
  </div>
  <table class="w-full text-left text-small">
    <thead>
      <tr class="border-b border-line text-caption text-fg-muted">
        <th scope="col" class="py-2 font-medium">{content.event}</th>
        {#each content.channels as channel (channel)}
          <th scope="col" class="w-16 py-2 text-center font-medium">{channel}</th>
        {/each}
      </tr>
    </thead>
    <tbody class="divide-y divide-line">
      {#each content.events as event (event.name)}
        <tr>
          <th scope="row" class="py-3 pr-3 font-regular">
            <span class="block font-medium">{event.name}</span><span class="block text-caption font-regular text-fg-muted">
              {event.text}
            </span>
          </th>
          {#each content.channels as channel, i (channel)}
            <td class="py-3 text-center align-middle">
              <Checkbox defaultChecked={event.on[i]} aria-label={content.choice(event.name, channel)} class="align-middle" />
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <div class="flex flex-col gap-4 rounded-lg border border-line p-4">
    <div class="flex items-center justify-between gap-4">
      <div>
        <Label for="notification-quiet">
          {content.quiet}
        </Label>
        <p id="notification-quiet-text" class="text-caption text-fg-muted">{content.quietText}</p>
      </div>
      <Switch bind:checked={quiet} id="notification-quiet" aria-describedby="notification-quiet-text" />
    </div>
    {#if quiet}
      <div class="flex flex-wrap gap-4">
        <Hour id="notification-from" label={content.from} value="22:00" />
        <Hour id="notification-to" label={content.to} value="07:00" />
      </div>
    {/if}
  </div>
</Card>
