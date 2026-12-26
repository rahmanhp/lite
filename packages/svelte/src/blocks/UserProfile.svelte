<script lang="ts">
  import { CalendarStrokeIcon, CheckStrokeIcon, LinkStrokeIcon, LocationStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Link } from "@/components/ui/link";
  import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  let following = $state(false);
  const facts = $derived([
    [content.numbers.projects, content.projects],
    [content.numbers.followers, content.followers + (following ? 1 : 0)],
    [content.numbers.following, content.follows],
  ] as const);
</script>

<Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
  <div class="flex flex-wrap items-start justify-between gap-4">
    <div class="flex min-w-0 items-center gap-4">
      <Avatar size={56} aria-hidden="true">
        <AvatarFallback>
          {content.initials}
        </AvatarFallback>
      </Avatar>
      <div class="min-w-0">
        <h2 class="text-h4 font-semibold">{content.name}</h2>
        <p class="text-small text-fg-muted">{content.role}</p>
      </div>
    </div>
    <div class="flex gap-2">
      <Button size="sm" variant="secondary">
        {content.message}
      </Button>
      <Button size="sm" variant={following ? "secondary" : "primary"} aria-pressed={following} onclick={() => (following = !following)}>
        {#if following}
          <CheckStrokeIcon aria-hidden="true" />
        {/if}
        {following ? content.following : content.follow}
      </Button>
    </div>
  </div>
  <p class="text-small">{content.about}</p>
  <ul class="flex flex-wrap gap-x-4 gap-y-2 text-caption text-fg-muted">
    <li class="flex items-center gap-1.5">
      <LocationStrokeIcon aria-hidden="true" class="size-4" />
      {content.place}
    </li>
    <li class="flex items-center gap-1.5">
      <LinkStrokeIcon aria-hidden="true" class="size-4" />
      <Link href="#" class="text-caption">
        {content.site}
      </Link>
    </li>
    <li class="flex items-center gap-1.5">
      <CalendarStrokeIcon aria-hidden="true" class="size-4" />
      {content.joined}
    </li>
  </ul>
  <dl class="grid grid-cols-3 divide-x divide-line rounded-lg border border-line py-3 text-center">
    {#each facts as [label, value] (label)}
      <div class="flex flex-col-reverse px-2">
        <dt class="text-caption text-fg-muted">{label}</dt>
        <dd class="text-h5 font-semibold tabular-nums">{number.format(value)}</dd>
      </div>
    {/each}
  </dl>
  <Tabs defaultValue="work">
    <TabsList aria-label={content.sections}>
      <TabsTrigger value="work">
        {content.tabs.work}
      </TabsTrigger>
      <TabsTrigger value="about">
        {content.tabs.about}
      </TabsTrigger>
    </TabsList>
    <TabsContent value="work">
      <ul class="divide-y divide-line">
        {#each content.work as item (item.title)}
          <li>
            <a href="#" class="block rounded-md py-3 hover:text-link">
              <span class="block text-small font-medium">{item.title}</span><span class="block text-caption text-fg-muted">
                {item.text}
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </TabsContent>
    <TabsContent value="about">
      <h3 class="text-small font-semibold">{content.skillsTitle}</h3>
      <ul class="mt-2 flex flex-wrap gap-2">
        {#each content.skills as skill (skill)}
          <li>
            <Badge variant="outline">
              {skill}
            </Badge>
          </li>
        {/each}
      </ul>
    </TabsContent>
  </Tabs>
</Card>
