"use client";

import { CancelIcon, MenuIcon } from "lite-icons-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { en as copy } from "@/content/en";
import type { NavGroup } from "@/lib/docs-nav";
import { DocsSidebar } from "./docs-sidebar";

/** Up to 1024px: the header's menu button (a cross while open) and the docs sidebar in a Nav Drawer. */
export function SiteMenu({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  return (
    <NavDrawer
      open={open}
      onOpenChange={setOpen}
      title={copy.site.docsNav}
      className="px-5 pt-6 pb-8"
      trigger={
        <NavDrawerTrigger asChild>
          <IconButton aria-label={open ? copy.site.menu.close : copy.site.menu.open} className="wide:hidden [&_svg]:size-5">
            {open ? <CancelIcon aria-hidden="true" /> : <MenuIcon aria-hidden="true" />}
          </IconButton>
        </NavDrawerTrigger>
      }
    >
      <DocsSidebar groups={groups} />
    </NavDrawer>
  );
}
