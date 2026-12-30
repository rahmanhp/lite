"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { platformOf } from "@/lib/platforms";
import { usePlatform } from "@/lib/use-platform";

/** A link to Setup, Components or Blocks of the web that follows the platform someone picked. Any other link stays as it is. */
export function PlatformLink({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const platform = usePlatform();
  const [, section, on, ...page] = href.split("/");
  const follows = platformOf(href) === "web" && on === "web" && page.length === 0;
  return <NextLink href={follows ? `/${section}/${platform}` : href} prefetch={false} {...props} />;
}
