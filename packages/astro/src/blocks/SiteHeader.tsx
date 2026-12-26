/** @jsxImportSource preact */
import { cubeStrokeIcon, menuStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer/preact";
import { NavigationMenu, NavigationMenuCard, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu/preact";
import { Sidebar, SidebarItem } from "@/components/ui/sidebar/preact";
import { createIcon } from "@/lib/icon";

const CubeStrokeIcon = createIcon(cubeStrokeIcon);
const MenuStrokeIcon = createIcon(menuStrokeIcon);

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
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-60 w-full @container">
      <header className="flex h-16 items-center gap-4 rounded-lg border border-line bg-bg px-4 @sm:px-6">
        <a href="#" className="flex shrink-0 items-center gap-2 text-body font-semibold whitespace-nowrap">
          <CubeStrokeIcon aria-hidden="true" className="size-6 text-link" />
          {content.brand}
        </a>
        <NavigationMenu aria-label={content.nav} className="hidden @sm:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>{content.product}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid grid-cols-2 gap-1">
                  {content.products.map((item) => (
                    <li key={item.title}>
                      <NavigationMenuCard href="#" title={item.title} description={item.text} />
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {content.links.map((link) => (
              <NavigationMenuItem key={link}>
                <NavigationMenuLink href="#">{link}</NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="ghost" className="hidden @sm:inline-flex">
            {content.signIn}
          </Button>
          <Button size="sm">{content.start}</Button>
          <NavDrawer
            open={open}
            onOpenChange={setOpen}
            title={content.nav}
            closeWhenWide={false}
            trigger={
              <NavDrawerTrigger asChild>
                <IconButton aria-label={content.menu} className="@sm:hidden">
                  <MenuStrokeIcon />
                </IconButton>
              </NavDrawerTrigger>
            }
          >
            <Sidebar aria-label={content.nav} className="w-full border-r-0 bg-transparent">
              {[...content.products.map((item) => item.title), ...content.links, content.signIn].map((label) => (
                <SidebarItem key={label} href="#">
                  {label}
                </SidebarItem>
              ))}
            </Sidebar>
          </NavDrawer>
        </div>
      </header>
    </div>
  );
}
