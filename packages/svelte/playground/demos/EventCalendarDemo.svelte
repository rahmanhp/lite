<script lang="ts">
  import { type CalendarView, EventCalendar } from "@/components/ui/event-calendar";
  import { fill } from "@/components/ui/input-utils";
  import { dataDemo as c } from "@/content/data-demo";

  let { view = "month" }: { view?: CalendarView } = $props();

  let chosen = $state("");
</script>

<div class="flex w-full flex-col gap-3">
  <EventCalendar
    events={[...c.calendar.events]}
    defaultDate={c.calendar.today}
    today={c.calendar.today}
    defaultView={view}
    onEventSelect={(event) => (chosen = event.title)}
  />
  <p role="status" class="text-small text-fg-muted">{chosen ? fill(c.calendar.chosen, { name: chosen }) : c.calendar.help}</p>
</div>
