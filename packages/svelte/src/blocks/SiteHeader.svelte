<script lang="ts">
  import { CubeStrokeIcon, MenuStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { IconButton } from "@/components/ui/icon-button";
  import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
  import {
    NavigationMenu,
    NavigationMenuCard,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
  } from "@/components/ui/navigation-menu";
  import { Sidebar, SidebarItem } from "@/components/ui/sidebar";

  /** Example content: replace it with your own. */
  const content = {
    brand: "Studio Biru",
    nav: "Site",
    menu: "Open menu",
    product: "Product",
    products: [
      { title: "Projects", text: "Plan work and follow it." },
      { title: "Files", text: "Everything in one place." },
      { title: "Reports", text: "See what changed this week." },
      { title: "Integrations", text: "Use the tools you know." },
    ],
    links: ["Pricing", "Customers"],
    signIn: "Sign in",
    start: "Start free",
  } as const;

  /** The top of a product site: brand, a menu with cards, and two actions. On narrow screens the links move to a drawer. */

  let open = $state(false);
</script>

<div class="min-h-60 w-full @container">
  <header class="flex h-16 items-center gap-4 rounded-lg border border-line bg-bg px-4 @sm:px-6">
    <a href="#" class="flex shrink-0 items-center gap-2 text-body font-semibold whitespace-nowrap">
      <CubeStrokeIcon aria-hidden="true" class="size-6 text-link" />
      {content.brand}
    </a>
    <NavigationMenu aria-label={content.nav} class="hidden @sm:flex">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>
            {content.product}
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul class="grid grid-cols-2 gap-1">
              {#each content.products as item (item.title)}
                <li><NavigationMenuCard href="#" title={item.title} description={item.text} /></li>
              {/each}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        {#each content.links as link (link)}
          <NavigationMenuItem>
            <NavigationMenuLink href="#">
              {link}
            </NavigationMenuLink>
          </NavigationMenuItem>
        {/each}
      </NavigationMenuList>
    </NavigationMenu>
    <div class="ml-auto flex items-center gap-2">
      <Button size="sm" variant="ghost" class="hidden @sm:inline-flex">
        {content.signIn}
      </Button>
      <Button size="sm">
        {content.start}
      </Button>
      <NavDrawer {open} onOpenChange={(next) => (open = next)} title={content.nav} closeWhenWide={false}>
        {#snippet trigger()}
          <NavDrawerTrigger>
            {#snippet child({ props })}
              <IconButton {...props} aria-label={content.menu} class="@sm:hidden">
                <MenuStrokeIcon />
              </IconButton>
            {/snippet}
          </NavDrawerTrigger>
        {/snippet}
        <Sidebar aria-label={content.nav} class="w-full border-r-0 bg-transparent">
          {#each [...content.products.map((item) => item.title), ...content.links, content.signIn] as label (label)}
            <SidebarItem href="#">
              {label}
            </SidebarItem>
          {/each}
        </Sidebar>
      </NavDrawer>
    </div>
  </header>
</div>
