import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  title: "Your storage is full",
  text: "Everything you saved is safe and you can still open it. New uploads wait until there is room.",
  meter: "Storage",
  note: "Files in the trash count too.",
  parts: [
    { label: "Videos", value: 8.6 },
    { label: "Images", value: 4.1 },
    { label: "Documents", value: 1.5 },
    { label: "Trash", value: 0.8 },
  ],
  limit: 15,
  choices: [
    {
      title: "Make room",
      text: "Empty the trash and remove large files. This frees 3.2 GB right away.",
      action: "Review large files",
      primary: false,
    },
    { title: "Get more space", text: "100 GB for $2 a month. You can go back at any time.", action: "Upgrade", primary: true },
  ],
};

/** A limit that people ran into: what still works, what fills it up, and two ways on. One of them is free. */
export function LimitReached() {
  return (
    <Box self="center" w="100%" maxW={640} gap={4}>
      <Alert tone="warning">
        <AlertTitle>{content.title}</AlertTitle>
        <AlertDescription>{content.text}</AlertDescription>
      </Alert>
      <Card>
        <UsageMeter
          label={content.meter}
          used={content.limit}
          limit={content.limit}
          format={(value) => `${value} GB`}
          parts={content.parts}
          note={content.note}
        />
      </Card>
      <Box gap={4}>
        {content.choices.map((choice) => (
          <Card key={choice.title} gap={1}>
            <Text variant="body" weight="semibold" role="heading">
              {choice.title}
            </Text>
            <Text variant="small" color="fgMuted" style={{ flex: 1 }}>
              {choice.text}
            </Text>
            <Button mt={3} self="start" variant={choice.primary ? "primary" : "secondary"}>
              {choice.action}
            </Button>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
