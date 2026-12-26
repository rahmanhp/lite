<script lang="ts">
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";

  /** Example content: replace it with your own. */
  const content = {
    title: "Six people, one calm product",
    lead: "We started in 2021 with a shared table in Jakarta. Today we work from four cities and still answer every email ourselves.",
    valuesTitle: "What we hold on to",
    values: [
      { title: "Say less", text: "A screen with one job is easier to use, and to fix." },
      { title: "Show the work", text: "Plans, prices and mistakes are public." },
      { title: "Leave on time", text: "Good work needs people who sleep." },
    ],
    teamTitle: "The team",
    team: [
      { initials: "AP", name: "Ana Putri", role: "Design" },
      { initials: "BS", name: "Bima Surya", role: "Engineering" },
      { initials: "DK", name: "Dina Kusuma", role: "Engineering" },
      { initials: "NL", name: "Nadia Lestari", role: "Support" },
      { initials: "RW", name: "Raka Wijaya", role: "Finance" },
      { initials: "SM", name: "Sari Melati", role: "Writing" },
    ],
    hiring: "We are looking for a seventh.",
    jobs: "See open roles",
  } as const;

  /** Who is behind a product: a short story, what the team believes in, and every face with a name. */
</script>

<section class="flex w-full max-w-240 flex-col gap-12 @container">
  <div class="max-w-160">
    <h2 class="text-h1 font-semibold text-balance">{content.title}</h2>
    <p class="mt-3 text-body-lg text-fg-muted">{content.lead}</p>
  </div>
  <div>
    <h3 class="text-h4 font-semibold">{content.valuesTitle}</h3>
    <ul class="mt-5 grid gap-6 @sm:grid-cols-3">
      {#each content.values as value (value.title)}
        <li class="border-t border-line-strong pt-4">
          <h4 class="text-body font-semibold">{value.title}</h4>
          <p class="mt-1 text-small text-fg-muted">{value.text}</p>
        </li>
      {/each}
    </ul>
  </div>
  <div>
    <h3 class="text-h4 font-semibold">{content.teamTitle}</h3>
    <ul class="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 @sm:grid-cols-3">
      {#each content.team as person (person.name)}
        <li class="flex flex-col gap-3 @min-[30rem]:flex-row @min-[30rem]:items-center">
          <Avatar size={56} aria-hidden="true">
            <AvatarFallback>
              {person.initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p class="text-small font-semibold">{person.name}</p>
            <p class="text-small text-fg-muted">{person.role}</p>
          </div>
        </li>
      {/each}
    </ul>
    <div class="mt-8 flex flex-wrap items-center gap-4">
      <p class="text-small text-fg-muted">{content.hiring}</p>
      <Button size="sm" variant="secondary">
        {content.jobs}
      </Button>
    </div>
  </div>
</section>
