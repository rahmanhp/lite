/** @jsxImportSource preact */
import { calendarStrokeIcon, checkStrokeIcon, linkStrokeIcon, locationStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Link } from "@/components/ui/link/preact";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/preact";
import { createIcon } from "@/lib/icon";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const LocationStrokeIcon = createIcon(locationStrokeIcon);
const LinkStrokeIcon = createIcon(linkStrokeIcon);
const CalendarStrokeIcon = createIcon(calendarStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  initials: "AP",
  name: "Ana Putri",
  role: "Product designer at Lite Design",
  about: "I design the parts of an app you never notice, and write about how they came to be.",
  place: "Jakarta",
  site: "anaputri.example",
  joined: "Joined March 2025",
  follow: "Follow",
  following: "Following",
  message: "Message",
  numbers: { projects: "Projects", followers: "Followers", following: "Following" },
  projects: 24,
  followers: 1280,
  follows: 96,
  sections: "Profile sections",
  tabs: { work: "Work", about: "About" },
  work: [
    { title: "Website redesign", text: "A calmer home page with one clear action." },
    { title: "Icon set", text: "Forty icons drawn on one grid." },
  ],
  skillsTitle: "Good at",
  skills: ["Interface design", "Writing", "Accessibility", "Prototyping"],
} as const;
const number = new Intl.NumberFormat("en-US");
/** A public profile: who someone is, how to follow or reach them, and their work. */
export function UserProfile() {
  const [following, setFollowing] = useState(false);
  const facts = [
    [content.numbers.projects, content.projects],
    [content.numbers.followers, content.followers + (following ? 1 : 0)],
    [content.numbers.following, content.follows],
  ] as const;
  return (
    <Card className="w-full max-w-160 gap-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar size={56} aria-hidden="true">
            <AvatarFallback>{content.initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="text-h4 font-semibold">{content.name}</h2>
            <p className="text-small text-fg-muted">{content.role}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary">
            {content.message}
          </Button>
          <Button size="sm" variant={following ? "secondary" : "primary"} aria-pressed={following} onClick={() => setFollowing(!following)}>
            {following && <CheckStrokeIcon aria-hidden="true" />}
            {following ? content.following : content.follow}
          </Button>
        </div>
      </div>
      <p className="text-small">{content.about}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-caption text-fg-muted">
        <li className="flex items-center gap-1.5">
          <LocationStrokeIcon aria-hidden="true" className="size-4" />
          {content.place}
        </li>
        <li className="flex items-center gap-1.5">
          <LinkStrokeIcon aria-hidden="true" className="size-4" />
          <Link href="#" className="text-caption">{content.site}</Link>
        </li>
        <li className="flex items-center gap-1.5">
          <CalendarStrokeIcon aria-hidden="true" className="size-4" />
          {content.joined}
        </li>
      </ul>
      <dl className="grid grid-cols-3 divide-x divide-line rounded-lg border border-line py-3 text-center">
        {facts.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-2">
            <dt className="text-caption text-fg-muted">{label}</dt>
            <dd className="text-h5 font-semibold tabular-nums">{number.format(value)}</dd>
          </div>
        ))}
      </dl>
      <Tabs defaultValue="work">
        <TabsList aria-label={content.sections}>
          <TabsTrigger value="work">{content.tabs.work}</TabsTrigger>
          <TabsTrigger value="about">{content.tabs.about}</TabsTrigger>
        </TabsList>
        <TabsContent value="work">
          <ul className="divide-y divide-line">
            {content.work.map((item) => (
              <li key={item.title}>
                <a href="#" className="block rounded-md py-3 hover:text-link">
                  <span className="block text-small font-medium">{item.title}</span>
                  <span className="block text-caption text-fg-muted">{item.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="about">
          <h3 className="text-small font-semibold">{content.skillsTitle}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {content.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="outline">{skill}</Badge>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
