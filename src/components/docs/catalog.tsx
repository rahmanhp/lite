import type { ReactNode } from "react";
import { GridFourStrokeIcon, ListStrokeIcon, PlusStrokeIcon, StarStrokeIcon } from "@liteds/icons-react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Toggle } from "@/components/ui/toggle";
import { en as copy } from "@/content/en";
import { docHref } from "@/lib/docs-nav";

const c = copy.catalog;
/** A few lines in the shape of content, for parts that only make sense at full size (tables, charts, menus). */
const lines = (
  <div className="flex w-32 flex-col gap-2">
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
  </div>
);

/** Real Lite components, shown small and inert: the tile name is what assistive tech reads. */
const PREVIEWS: Record<string, ReactNode> = {
  button: <Button size="sm">{c.save}</Button>,
  "icon-button": (
    <IconButton variant="secondary" size="sm" aria-label="">
      <PlusStrokeIcon />
    </IconButton>
  ),
  toggle: (
    <Toggle size="sm" defaultPressed>
      <GridFourStrokeIcon />
    </Toggle>
  ),
  "toggle-group": (
    <div className="flex gap-1">
      <Toggle size="sm" defaultPressed>
        <GridFourStrokeIcon />
      </Toggle>
      <Toggle size="sm">
        <ListStrokeIcon />
      </Toggle>
    </div>
  ),
  input: <Input placeholder={c.email} className="w-36" />,
  textarea: <div className="h-14 w-36 rounded-md border border-line bg-bg" />,
  checkbox: <Checkbox defaultChecked />,
  switch: <Switch defaultChecked />,
  badge: <Badge>{c.newBadge}</Badge>,
  progress: <Progress value={60} className="w-32" />,
  spinner: <Spinner />,
  skeleton: lines,
  alert: (
    <Alert tone="success" className="w-44">
      <AlertTitle>{c.saved}</AlertTitle>
    </Alert>
  ),
  avatar: (
    <AvatarGroup>
      <Avatar>
        <AvatarFallback>A</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>C</AvatarFallback>
      </Avatar>
    </AvatarGroup>
  ),
  star: <StarStrokeIcon className="size-6 text-fg-muted" />,
};

/** Figma `Components / <Platform>` group: a heading and a grid of tiles. */
export function ComponentGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 first:mt-5">
      <h3 className="text-h5 font-semibold text-fg">{title}</h3>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</ul>
    </section>
  );
}

/**
 * One component: a live, inert preview (web) or the name alone (native kits). Links to the component's page once it
 * is ready (`to` is a docs key such as `components/web/button`).
 */
export function ComponentTile({ name, preview, to }: { name: string; preview?: string; to?: string }) {
  const href = to ? docHref(to) : null;
  const body = (
    <>
      {preview && (
        <div inert aria-hidden="true" className="flex h-24 items-center justify-center rounded-md bg-surface">
          {PREVIEWS[preview] ?? lines}
        </div>
      )}
      <span className={preview ? "mt-3 block text-small font-medium text-fg" : "text-small font-medium text-fg"}>{name}</span>
    </>
  );
  const box = "block h-full rounded-lg border border-line bg-bg p-3";
  return (
    <li>
      {href ? (
        <a href={href} className={`${box} transition-colors hover:border-line-strong`}>
          {body}
        </a>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  );
}
