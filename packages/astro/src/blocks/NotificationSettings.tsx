/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Card } from "@/components/ui/card/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { Label } from "@/components/ui/label/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Switch } from "@/components/ui/switch/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Notifications",
  lead: "Choose what reaches you, and where.",
  event: "Event",
  channels: ["Email", "Push"],
  choice: (event: string, channel: string) => `${event} by ${channel.toLowerCase()}`,
  events: [
    { name: "Mentions", text: "When someone writes your name.", on: [true, true] },
    { name: "Assigned tasks", text: "When a task becomes yours.", on: [true, true] },
    { name: "Comments", text: "On projects you follow.", on: [false, true] },
    { name: "Weekly summary", text: "Every Monday morning.", on: [true, false] },
  ],
  quiet: "Quiet hours",
  quietText: "Hold push notifications while you rest.",
  from: "From",
  to: "To",
  hours: ["06:00", "07:00", "08:00", "20:00", "21:00", "22:00"],
} as const;
/** Events in rows and channels in columns, with quiet hours for push. */
export function NotificationSettings() {
  const [quiet, setQuiet] = useState(true);
  return (
    <Card className="w-full max-w-160 gap-5 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <table className="w-full text-left text-small">
        <thead>
          <tr className="border-b border-line text-caption text-fg-muted">
            <th scope="col" className="py-2 font-medium">
              {content.event}
            </th>
            {content.channels.map((channel) => (
              <th key={channel} scope="col" className="w-16 py-2 text-center font-medium">
                {channel}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {content.events.map((event) => (
            <tr key={event.name}>
              <th scope="row" className="py-3 pr-3 font-regular">
                <span className="block font-medium">{event.name}</span>
                <span className="block text-caption font-regular text-fg-muted">{event.text}</span>
              </th>
              {content.channels.map((channel, i) => (
                <td key={channel} className="py-3 text-center align-middle">
                  <Checkbox defaultChecked={event.on[i]} aria-label={content.choice(event.name, channel)} className="align-middle" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-col gap-4 rounded-lg border border-line p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="notification-quiet">{content.quiet}</Label>
            <p id="notification-quiet-text" className="text-caption text-fg-muted">
              {content.quietText}
            </p>
          </div>
          <Switch id="notification-quiet" checked={quiet} onCheckedChange={setQuiet} aria-describedby="notification-quiet-text" />
        </div>
        {quiet && (
          <div className="flex flex-wrap gap-4">
            <Hour id="notification-from" label={content.from} value="22:00" />
            <Hour id="notification-to" label={content.to} value="07:00" />
          </div>
        )}
      </div>
    </Card>
  );
}
function Hour({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id} className="font-regular text-fg-muted">
        {label}
      </Label>
      <Select defaultValue={value}>
        <SelectTrigger id={id} className="w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {content.hours.map((hour) => (
            <SelectItem key={hour} value={hour}>
              {hour}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
