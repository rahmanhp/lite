import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/ui/link";

/** Example content: replace it with your own. */
const content = {
  from: "RH",
  title: "Rahman invited you to Lite Design",
  text: "Join as an Editor to work on projects and libraries with the team.",
  members: "Ana, Dina, Bima and 9 others are here",
  initials: ["AP", "DK", "BS"],
  more: "+9",
  join: "Join workspace",
  decline: "Decline",
  account: "You are signed in as ana@example.com.",
  change: "Use another account",
} as const;

/** Who invited you, to what and as what, who is already there, and one step to join. */
export function AcceptInvite() {
  return (
    <Card className="w-full max-w-105 items-center gap-5 p-8 text-center">
      <Avatar size={56} aria-hidden="true">
        <AvatarFallback>{content.from}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-2">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.text}</p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <AvatarGroup aria-hidden="true">
          {content.initials.map((initials) => (
            <Avatar key={initials}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>{content.more}</AvatarGroupCount>
        </AvatarGroup>
        <p className="text-caption text-fg-muted">{content.members}</p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Button className="w-full">{content.join}</Button>
        <Button variant="ghost" className="w-full">
          {content.decline}
        </Button>
      </div>
      <p className="text-caption text-fg-muted">
        {content.account} <Link href="#" className="text-caption">{content.change}</Link>
      </p>
    </Card>
  );
}
