<script lang="ts">
  import { MenuStrokeIcon } from "@liteds/icons-svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/breadcrumb";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
  import { Sidebar } from "@/components/ui/sidebar";
  import { content } from "./app-shell";
  import NavItems from "./AppShellNavItems.svelte";

  /** The frame of an app: sidebar, a header with breadcrumbs, and the page. On narrow screens the sidebar is a drawer. */

  let open = $state(false);
</script>

<div class="w-full @container">
  <div class="flex min-h-110 overflow-hidden rounded-lg border border-line bg-bg">
    <Sidebar aria-label={content.nav} class="hidden h-auto w-50 @sm:flex">
      <NavItems />
    </Sidebar>
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-14 items-center gap-2 border-b border-line px-4">
        <NavDrawer {open} onOpenChange={(next) => (open = next)} title={content.nav} closeWhenWide={false}>
          {#snippet trigger()}
            <NavDrawerTrigger>
              {#snippet child({ props })}
                <IconButton {...props} aria-label={content.menu} class="-ml-2 @sm:hidden">
                  <MenuStrokeIcon />
                </IconButton>
              {/snippet}
            </NavDrawerTrigger>
          {/snippet}
          <Sidebar aria-label={content.nav} class="w-full border-r-0 bg-transparent">
            <NavItems />
          </Sidebar>
        </NavDrawer>
        <Breadcrumb class="min-w-0 flex-1">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">
                {content.parent}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {content.current}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Avatar role="img" aria-label={content.user.name}>
          <AvatarFallback>
            {content.user.initials}
          </AvatarFallback>
        </Avatar>
      </header>
      <div class="flex flex-1 flex-col gap-5 p-4 @sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-h4 font-semibold">{content.title}</h2>
            <p class="text-small text-fg-muted">{content.lead}</p>
          </div>
          <Button>
            {content.action}
          </Button>
        </div>
        <ul class="divide-y divide-line rounded-lg border border-line">
          {#each content.projects as project (project.name)}
            <li>
              <a href="#" class="block px-4 py-3 transition-colors hover:bg-muted">
                <span class="block text-small font-medium">{project.name}</span><span class="block text-caption text-fg-muted">
                  {project.text}
                </span>
              </a>
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </div>
</div>
