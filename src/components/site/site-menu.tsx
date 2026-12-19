"use client";

import { CancelStrokeIcon, MenuStrokeIcon } from "@liteds/icons-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { en as copy } from "@/content/en";
import type { NavGroup } from "@/lib/docs-nav";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import { DocsSidebar } from "./docs-sidebar";

/** Up to 1024px: the header's menu button (a cross while open) and the docs sidebar in a Nav Drawer. */
export function SiteMenu({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  return (
    <NavDrawer
      open={open}
      onOpenChange={setOpen}
      onOpenAutoFocus={focusFieldWithKeyboardOnly}
      title={copy.site.docsNav}
      trigger={
        <NavDrawerTrigger asChild>
          <IconButton aria-label={open ? copy.site.menu.close : copy.site.menu.open} className="wide:hidden [&_svg]:size-5">
            {open ? <CancelStrokeIcon aria-hidden="true" /> : <MenuStrokeIcon aria-hidden="true" />}
          </IconButton>
        </NavDrawerTrigger>
      }
    >
      <DocsSidebar groups={groups} />
    </NavDrawer>
  );
}
