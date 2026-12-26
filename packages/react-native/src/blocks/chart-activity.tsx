import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Box } from "@/components/ui/box";
import { Card, CardTitle } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { Text } from "@/components/ui/text";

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
    <Box w="100%">
      <Box gap={4}>
        <Card>
          <Chart title={content.chart} series={content.series} data={content.months.map((label, i) => ({ label, value: VISITORS[i] }))} />
        </Card>
        <Card>
          <CardTitle>{content.activityTitle}</CardTitle>
          <Box gap={4}>
            {content.activity.map((item) => (
              <Box key={item.text} row align="center" gap={3}>
                <Avatar size={32}>
                  <AvatarFallback>{item.initials}</AvatarFallback>
                </Avatar>
                <Box shrink>
                  <Text variant="small" weight="medium">
                    {item.text}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {item.time}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
