<script lang="ts">
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Card, CardTitle } from "@/components/ui/card";
  import { Chart } from "@/components/ui/chart";

  /** Example content: replace it with your own. */
  const content = {
    chart: "Visitors",
    series: "This year",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    activityTitle: "Recent activity",
    activity: [
      { initials: "AP", text: "Ana published Button", time: "2 min ago" },
      { initials: "RH", text: "Rahman updated tokens", time: "1 h ago" },
      { initials: "DK", text: "Dina joined the team", time: "Yesterday" },
    ],
  } as const;

  const VISITORS = [42, 58, 51, 74, 66, 88];

  /** A chart of the main number beside the latest activity; stacked on narrow screens. */
</script>

<div class="w-full @container">
  <div class="grid gap-4 @sm:grid-cols-[3fr_2fr]">
    <Card>
      <Chart title={content.chart} series={content.series} data={content.months.map((label, i) => ({ label, value: VISITORS[i] }))} />
    </Card>
    <Card>
      <CardTitle>
        {content.activityTitle}
      </CardTitle>
      <ul class="flex flex-col gap-4">
        {#each content.activity as item (item.text)}
          <li class="flex items-center gap-3">
            <Avatar size={32}>
              <AvatarFallback>
                {item.initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p class="text-small font-medium">{item.text}</p>
              <p class="text-caption text-fg-muted">{item.time}</p>
            </div>
          </li>
        {/each}
      </ul>
    </Card>
  </div>
</div>
