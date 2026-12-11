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
export function ChartActivity() {
  return (
    <div className="w-full @container">
      <div className="grid gap-4 @sm:grid-cols-[3fr_2fr]">
        <Card>
          <Chart title={content.chart} series={content.series} data={content.months.map((label, i) => ({ label, value: VISITORS[i] }))} />
        </Card>
        <Card>
          <CardTitle>{content.activityTitle}</CardTitle>
          <ul className="flex flex-col gap-4">
            {content.activity.map((item) => (
              <li key={item.text} className="flex items-center gap-3">
                <Avatar size={32}>
                  <AvatarFallback>{item.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-small font-medium">{item.text}</p>
                  <p className="text-caption text-fg-muted">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
