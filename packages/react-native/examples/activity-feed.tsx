import { ActivityFeed } from "@/components/ui/activity-feed";
import { Text } from "@/components/ui/text";

<ActivityFeed
  items={[
    {
      id: "1",
      person: ayu,
      action: (
        <>
          commented on <Text>Launch plan</Text>
        </>
      ),
      time: "9:41 AM",
      day: "Today",
    },
  ]}
/>
