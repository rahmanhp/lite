import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { blocks } from "@/content/blocks";

const t = blocks.overview;
const VISITORS = [42, 58, 51, 74, 66, 88];

/** A chart of the main number beside the latest activity; stacked on narrow screens. */
export function ChartActivity() {
  return (
    <div className="w-full @container">
      <div className="grid gap-4 @sm:grid-cols-[3fr_2fr]">
        <Card>
          <Chart title={t.chart} series={t.series} data={t.months.map((label, i) => ({ label, value: VISITORS[i] }))} />
        </Card>
        <Card>
          <CardTitle>{t.activityTitle}</CardTitle>
          <ul className="flex flex-col gap-4">
            {t.activity.map((item) => (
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
