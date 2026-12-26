import { EnvelopeStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Check your inbox",
  before: "We sent a link to",
  email: "ana@example.com",
  after: "Open it to finish creating your account. It works for 24 hours.",
  open: "Open email app",
  resend: "Send it again",
  wait: (seconds: number) => `Send it again in ${seconds}s`,
  sent: "Sent. It can take a minute to arrive.",
  hint: "Nothing there? Look in spam, or",
  change: "use another email",
} as const;
const WAIT = 30;

/** After sign-up: where the link went, how long it works, and what to do when it does not arrive. */
export function VerifyEmail() {
  const [seconds, setSeconds] = useState(0);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return (
    <Card w="100%" maxW={420} align="center" gap={5} p={8}>
      <Box row size={48} align="center" justify="center" radius="card" bg="primarySubtle">
        <Icon as={EnvelopeStrokeIcon} size={24} color="link" />
      </Box>
      <Box gap={2}>
        <Text align="center" variant="h4">
          {content.title}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.before}{" "}
          <Text weight="medium" color="fg">
            {content.email}
          </Text>
          . {content.after}
        </Text>
      </Box>
      <Box w="100%" gap={2}>
        <Button>{content.open}</Button>
        <Button
          tabular
          variant="secondary"
          aria-disabled={seconds > 0 || undefined}
          onPress={() => {
            if (seconds > 0) return;
            setSent(true);
            setSeconds(WAIT);
          }}
        >
          {seconds > 0 ? content.wait(seconds) : content.resend}
        </Button>
      </Box>
      {sent ? (
        <Text align="center" variant="caption" color="success" aria-live="polite">
          {content.sent}
        </Text>
      ) : null}
      <Text align="center" variant="caption" color="fgMuted">
        {content.hint} <Link variant="caption">{content.change}</Link>.
      </Text>
    </Card>
  );
}
