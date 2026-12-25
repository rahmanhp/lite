<script setup lang="ts">
import { CubeStrokeIcon, MenuStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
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

const open = ref(false);
</script>

<template>
  <div class="min-h-60 w-full @container">
    <header class="flex h-16 items-center gap-4 rounded-lg border border-line bg-bg px-4 @sm:px-6">
      <a href="#" class="flex shrink-0 items-center gap-2 text-body font-semibold whitespace-nowrap">
        <CubeStrokeIcon aria-hidden="true" class="size-6 text-link" />
        {{ content.brand }}
      </a>
      <NavigationMenu :aria-label="content.nav" class="hidden @sm:flex">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>{{ content.product }}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="grid grid-cols-2 gap-1">
                <li v-for="item in content.products" :key="item.title">
                  <NavigationMenuCard href="#" :title="item.title" :description="item.text" />
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem v-for="link in content.links" :key="link">
            <NavigationMenuLink href="#">{{ link }}</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div class="ml-auto flex items-center gap-2">
        <Button size="sm" variant="ghost" class="hidden @sm:inline-flex">{{ content.signIn }}</Button>
        <Button size="sm">{{ content.start }}</Button>
        <NavDrawer v-model:open="open" :title="content.nav" :close-when-wide="false">
          <template #trigger>
            <NavDrawerTrigger as-child>
              <IconButton :aria-label="content.menu" class="@sm:hidden">
                <MenuStrokeIcon />
              </IconButton>
            </NavDrawerTrigger>
          </template>
          <Sidebar :aria-label="content.nav" class="w-full border-r-0 bg-transparent">
            <SidebarItem
              v-for="label in [...content.products.map((item) => item.title), ...content.links, content.signIn]"
              :key="label"
              href="#"
            >
              {{ label }}
            </SidebarItem>
          </Sidebar>
        </NavDrawer>
      </div>
    </header>
  </div>
</template>
