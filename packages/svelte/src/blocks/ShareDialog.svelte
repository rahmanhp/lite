<script lang="ts">
  import { GlobeSimpleStrokeIcon, LockStrokeIcon, ShareStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { CopyField } from "@/components/ui/copy-field";
  import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
  import { PeoplePicker } from "@/components/ui/people-picker";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

  /** Example content: replace it with your own. */
  const content = {
    file: "Launch plan",
    fileText: "Edited by Ana 10 minutes ago",
    open: "Share",
    title: "Share “Launch plan”",
    text: "People you add get an email with the link.",
    add: "Add people",
    placeholder: "Name or email",
    invite: "Invite",
    role: "They can",
    roles: { view: "Can view", comment: "Can comment", edit: "Can edit" },
    remove: "Remove",
    roleOf: (name: string) => `Access of ${name}`,
    who: "People with access",
    owner: "Owner",
    invited: (count: number) => (count === 1 ? "1 person invited" : `${count} people invited`),
    removed: (name: string) => `${name} no longer has access`,
    general: "Anyone else",
    access: { off: "Only people above", link: "Anyone with the link" },
    accessText: { off: "The link opens only for people on the list.", link: "No sign-in needed. They can view." },
    link: "Link",
    address: "https://example.com/files/launch-plan",
    me: "ana",
    people: [
      { id: "ana", name: "Ana Putri", detail: "ana@example.com" },
      { id: "bima", name: "Bima Surya", detail: "bima@example.com" },
      { id: "citra", name: "Citra Lestari", detail: "citra@example.com" },
      { id: "dina", name: "Dina Kusuma", detail: "dina@example.com" },
      { id: "eko", name: "Eko Wijaya", detail: "eko@example.com" },
    ],
  };

  type Role = keyof typeof content.roles;

  type Access = keyof typeof content.access;

  const initials = (name: string) =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("");

  /** Who can open a file: invite people with a role, change or remove access, and decide what the link does. */

  let members = $state.raw<{ id: string; role: Role }[]>([{ id: "bima", role: "edit" }]);
  let chosen = $state.raw<string[]>([]);
  let role = $state<Role>("view");
  let access = $state<Access>("off");
  let message = $state("");
  const person = (id: string) => content.people.find((other) => other.id === id)!;
  const free = $derived(content.people.filter((other) => other.id !== content.me && !members.some((member) => member.id === other.id)));
  const AccessIcon = $derived(access === "link" ? GlobeSimpleStrokeIcon : LockStrokeIcon);
</script>

{#snippet roles()}
  {#each Object.entries(content.roles) as [value, label] (value)}
    <SelectItem {value}>
      {label}
    </SelectItem>
  {/each}
{/snippet}

<Card class="w-full max-w-120 flex-row items-center justify-between gap-4 p-4">
  <div class="min-w-0">
    <h2 class="truncate text-small font-semibold">{content.file}</h2>
    <p class="truncate text-caption text-fg-muted">{content.fileText}</p>
  </div>
  <Dialog onOpenChange={() => (message = "")}>
    <DialogTrigger>
      {#snippet child({ props })}
        <Button {...props} size="sm">
          <ShareStrokeIcon aria-hidden="true" />
          {content.open}
        </Button>
      {/snippet}
    </DialogTrigger>
    <DialogContent class="@container">
      <DialogHeader>
        <DialogTitle>
          {content.title}
        </DialogTitle>
        <DialogDescription>
          {content.text}
        </DialogDescription>
      </DialogHeader>
      <form
        class="flex flex-col gap-2"
        onsubmit={(event) => {
          event.preventDefault();
          if (chosen.length === 0) return;
          members = [...members, ...chosen.map((id) => ({ id, role }))];
          message = content.invited(chosen.length);
          chosen = [];
        }}
      >
        <PeoplePicker bind:value={chosen} aria-label={content.add} placeholder={content.placeholder} people={free} />
        <div class="flex justify-end gap-2">
          <Select value={role} onValueChange={(value) => (role = value as Role)}>
            <SelectTrigger size="sm" aria-label={content.role} class="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {@render roles()}
            </SelectContent>
          </Select>
          <Button type="submit" size="sm" disabled={chosen.length === 0}>
            {content.invite}
          </Button>
        </div>
      </form>
      <section aria-labelledby="share-dialog-who" class="flex flex-col gap-3">
        <h3 id="share-dialog-who" class="text-small font-semibold">{content.who}</h3>
        <ul class="flex flex-col gap-3">
          {#each [{ id: content.me, role: null }, ...members] as member (member.id)}
            {@const { name, detail } = person(member.id)}
            <li class="flex items-center gap-3">
              <Avatar size={32}>
                <AvatarFallback>
                  {initials(name)}
                </AvatarFallback>
              </Avatar>
              <div class="min-w-0 flex-1">
                <p class="truncate text-small font-medium">{name}</p>
                <p class="truncate text-caption text-fg-muted">{detail}</p>
              </div>
              {#if member.role}
                <Select
                  value={member.role}
                  onValueChange={(value: string) => {
                    if (value === "remove") {
                      members = members.filter((other) => other.id !== member.id);
                      message = content.removed(name);
                    } else members = members.map((other) => (other.id === member.id ? { ...other, role: value as Role } : other));
                  }}
                >
                  <SelectTrigger size="sm" aria-label={content.roleOf(name)} class="w-36 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {@render roles()}
                    <SelectItem value="remove">
                      {content.remove}
                    </SelectItem>
                  </SelectContent>
                </Select>
              {:else}
                <span class="text-small text-fg-muted">{content.owner}</span>
              {/if}
            </li>
          {/each}
        </ul>
      </section>
      <section aria-labelledby="share-dialog-general" class="flex flex-col gap-3 border-t border-line pt-4">
        <h3 id="share-dialog-general" class="text-small font-semibold">{content.general}</h3>
        <div class="flex items-center gap-3">
          <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
            <AccessIcon aria-hidden="true" class="size-4" />
          </span>
          <div class="min-w-0 flex-1">
            <Select value={access} onValueChange={(value) => (access = value as Access)}>
              <SelectTrigger size="sm" aria-labelledby="share-dialog-general" aria-describedby="share-dialog-access" class="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {#each Object.entries(content.access) as [value, label] (value)}
                  <SelectItem {value}>
                    {label}
                  </SelectItem>
                {/each}
              </SelectContent>
            </Select>
            <p id="share-dialog-access" class="mt-1 text-caption text-fg-muted">{content.accessText[access]}</p>
          </div>
        </div>
        <CopyField aria-label={content.link} value={content.address} />
      </section>
      <p role="status" class="text-caption text-fg-muted empty:hidden">{message || null}</p>
    </DialogContent>
  </Dialog>
</Card>
