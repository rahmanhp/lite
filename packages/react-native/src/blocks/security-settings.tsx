import { DeviceMobileStrokeIcon, FingerprintStrokeIcon, LaptopStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Security",
  lead: "How you sign in, and where you are signed in now.",
  twoStep: "Two-step sign-in",
  twoStepText: "Ask for a code from your authenticator app.",
  passkey: { name: "MacBook passkey", text: "Added 12 November, last used today", add: "Add passkey" },
  passkeys: "Passkeys",
  sessions: "Active sessions",
  current: "This device",
  signOut: "Sign out",
  signOutOf: (name: string) => `Sign out of ${name}`,
  signOutAll: "Sign out of all other devices",
  signedOut: (name: string) => `${name} is signed out.`,
  signedOutAll: "All other devices are signed out.",
  devices: [
    { name: "Chrome on macOS", text: "Jakarta, now", phone: false, current: true },
    { name: "Lite on iPhone", text: "Jakarta, 2 hours ago", phone: true, current: false },
    { name: "Safari on iPad", text: "Bandung, 3 days ago", phone: true, current: false },
  ],
} as const;
const tile = "flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted";

/** Two-step sign-in, passkeys and the devices in use, each with a way to sign it out. */
export function SecuritySettings() {
  const [devices, setDevices] = useState<readonly (typeof content.devices)[number][]>(content.devices);
  const [message, setMessage] = useState("");
  return (
    <Card w="100%" maxW={640} gap={6} p={4}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box row align="center" justify="between" gap={4} radius="card" border p={4}>
        <Box shrink>
          <Label>{content.twoStep}</Label>
          <Text variant="caption" color="fgMuted">
            {content.twoStepText}
          </Text>
        </Box>
        <Switch aria-label={content.twoStep} defaultChecked />
      </Box>
      <Box gap={3}>
        <Box row align="center" justify="between" gap={3}>
          <Text variant="small" weight="semibold" role="heading">
            {content.passkeys}
          </Text>
          <Button size="sm" variant="secondary">
            {content.passkey.add}
          </Button>
        </Box>
        <Box row align="center" gap={3}>
          <Box row size={36} align="center" justify="center" radius="md" bg="muted">
            <Icon as={FingerprintStrokeIcon} size={18} color="fgMuted" />
          </Box>
          <Box shrink>
            <Text variant="small" weight="medium">
              {content.passkey.name}
            </Text>
            <Text variant="caption" color="fgMuted">
              {content.passkey.text}
            </Text>
          </Box>
        </Box>
      </Box>
      <Box gap={1}>
        <Text variant="small" weight="semibold" role="heading">
          {content.sessions}
        </Text>
        <Box divide>
          {devices.map((device) => {
            const Glyph = device.phone ? DeviceMobileStrokeIcon : LaptopStrokeIcon;
            return (
              <Box key={device.name} row align="center" gap={3} py={3}>
                <Box row size={36} align="center" justify="center" radius="md" bg="muted">
                  <Icon as={Glyph} size={18} color="fgMuted" />
                </Box>
                <Box flex>
                  <Text variant="small" weight="medium">
                    {device.name}
                  </Text>
                  <Text variant="caption" color="fgMuted">
                    {device.text}
                  </Text>
                </Box>
                {device.current ? (
                  <Badge variant="success" self="center">
                    {content.current}
                  </Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={content.signOutOf(device.name)}
                    onPress={() => {
                      setDevices(devices.filter((other) => other !== device));
                      setMessage(content.signedOut(device.name));
                    }}
                  >
                    {content.signOut}
                  </Button>
                )}
              </Box>
            );
          })}
        </Box>
        {devices.length > 1 && (
          <Button
            self="start"
            size="sm"
            variant="secondary"
            onPress={() => {
              setDevices(devices.filter((device) => device.current));
              setMessage(content.signedOutAll);
            }}
          >
            {content.signOutAll}
          </Button>
        )}
        <Text variant="caption" color="fgMuted" aria-live="polite" style={{ paddingTop: 8 }}>
          {message || null}
        </Text>
      </Box>
    </Card>
  );
}
