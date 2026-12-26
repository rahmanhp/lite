<script lang="ts">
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
</script>

<Card class="w-full max-w-105 items-center gap-5 p-8 text-center">
  <Avatar size={56} aria-hidden="true">
    <AvatarFallback>
      {content.from}
    </AvatarFallback>
  </Avatar>
  <div class="flex flex-col gap-2">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p class="text-small text-fg-muted">{content.text}</p>
  </div>
  <div class="flex flex-col items-center gap-2">
    <AvatarGroup aria-hidden="true">
      {#each content.initials as initials (initials)}
        <Avatar>
          <AvatarFallback>
            {initials}
          </AvatarFallback>
        </Avatar>
      {/each}
      <AvatarGroupCount>
        {content.more}
      </AvatarGroupCount>
    </AvatarGroup>
    <p class="text-caption text-fg-muted">{content.members}</p>
  </div>
  <div class="flex w-full flex-col gap-2">
    <Button class="w-full">
      {content.join}
    </Button>
    <Button variant="ghost" class="w-full">
      {content.decline}
    </Button>
  </div>
  <p class="text-caption text-fg-muted">
    {content.account}
    <Link href="#" class="text-caption">
      {content.change}
    </Link>
  </p>
</Card>
