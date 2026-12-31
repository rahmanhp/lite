import fs from "node:fs";
import path from "node:path";
import { ArrowRightStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { en as copy } from "@/content/en";
import { resources } from "@/content/resources";
import { HIGHLIGHTS } from "@/content/whats-new";
import { formatReleaseDate, getReleases } from "@/lib/release";
import { SITE } from "@/lib/site";

const t = resources.kits;

/** Small, inert pictures of each kit (Figma `Card / Kit` previews), drawn with tokens only. */
const PREVIEWS: Record<(typeof t.items)[number]["preview"], ReactNode> = {
  web: (
    <>
      <span className="rounded-md bg-primary px-4 py-2 text-small font-medium text-primary-fg">{t.previews.web}</span>
      <span className="flex h-5 w-9 items-center justify-end rounded-full bg-primary p-0.5">
        <span className="size-4 rounded-full bg-bg" />
      </span>
    </>
  ),
  ios: (
    <>
      <span className="flex h-6 w-10 items-center rounded-full bg-muted p-0.5 shadow-sm">
        <span className="size-5 rounded-full bg-bg shadow-sm" />
      </span>
      <span className="flex size-5 items-center justify-center rounded-full bg-danger-solid text-caption text-primary-fg">{t.previews.badge}</span>
    </>
  ),
  macos: <span className="w-28 rounded-sm border border-line bg-bg px-2 py-0.5 text-caption text-fg shadow-sm">{t.previews.macos}</span>,
  android: (
    <span className="flex size-10 items-center justify-center rounded-lg bg-bg text-link shadow-md">
      <PlusStrokeIcon className="size-5" />
    </span>
  ),
  windows: <span className="w-24 rounded-sm border border-line bg-bg px-2 py-1 text-caption text-fg">{t.previews.windows}</span>,
};

/** Figma `Resources / Figma kits`: one card per kit with a preview, its size and its link on Figma Community. */
export function FigmaKits() {
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {t.items.map((kit) => (
        <div key={kit.name} className="flex flex-col overflow-hidden rounded-xl border border-line bg-bg">
          <div aria-hidden="true" className="flex h-36 items-center justify-center gap-3 bg-primary-subtle">
            {PREVIEWS[kit.preview]}
          </div>
          <div className="flex flex-1 flex-col gap-1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-small font-semibold text-fg">{kit.name}</h3>
              <Badge variant="secondary">{t.components(kit.count)}</Badge>
            </div>
            <p className="text-caption text-fg-muted">{t.community}</p>
            <a href={SITE.figmaKits[kit.preview]} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-1 self-start text-small font-medium text-link hover:underline">
              {t.open}
              <ArrowRightStrokeIcon aria-hidden="true" className="size-4" />
              <span className="sr-only">
                {" "}
                {kit.name}, {copy.footer.newTab}
              </span>
            </a>
          </div>
        </div>
      ))}
      <div className="flex flex-col justify-center gap-1 rounded-xl border border-line bg-surface p-5">
        <h3 className="text-small font-semibold text-fg">{t.more.title}</h3>
        <p className="text-small text-fg-muted">{t.more.text}</p>
      </div>
    </div>
  );
}

/** Figma `Resources / Lite Logos` hero: the number of logos and what each comes as. */
export function LogoStats() {
  const l = resources.logos;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-line bg-surface p-6">
      <p className="flex items-baseline gap-2">
        <span className="text-h2 font-semibold text-fg">{l.count}</span>
        <span className="text-small text-fg-muted">{l.unit}</span>
      </p>
      <ul aria-label={l.label} className="flex flex-wrap gap-2">
        {l.tags.map((tag) => (
          <li key={tag}>
            <Badge variant="outline">{tag}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

const BULLET =
  "relative pl-4.5 text-small text-fg before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-primary";

type Release = { version: string; isoDate: string; sections: { title: string; items: string[] }[] };

/** Every release in `CHANGELOG.md` (written by hand before each release), read at build time. */
function readReleases(): Release[] {
  const text = fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8");
  const releases: Release[] = [];
  for (const line of text.split("\n")) {
    const version = line.match(/^#{2,3} \[(\d+\.\d+\.\d+)\]\([^)]*\)\s*\((\d{4}-\d{2}-\d{2})\)/);
    if (version) {
      releases.push({ version: version[1], isoDate: version[2], sections: [] });
      continue;
    }
    const release = releases.at(-1);
    if (!release) continue;
    const heading = line.match(/^#{3,4} (.+)$/);
    if (heading) release.sections.push({ title: resources.changelog.sections[heading[1].trim()] ?? heading[1].trim(), items: [] });
    const item = line.match(/^[*-] (.+)$/);
    if (item && release.sections.at(-1)) release.sections.at(-1)!.items.push(item[1].replace(/\s*\(\[[0-9a-f]{7}\]\([^)]*\)\)$/, ""));
  }
  return releases;
}

/** Figma `Resources / Changelog`, Releases: version and date on the left, what changed on the right. */
export function ReleaseNotes() {
  return (
    <ol className="mt-5 flex flex-col gap-8">
      {readReleases().map((release, i) => (
        <li key={release.version} className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <div className="flex flex-col items-start gap-1">
            <h3 className="text-h5 font-semibold text-fg">{release.version}</h3>
            <time dateTime={release.isoDate} className="text-caption text-fg-muted">
              {formatReleaseDate(release.isoDate)}
            </time>
            {i === 0 && <Badge>{resources.changelog.latest}</Badge>}
          </div>
          <div className="flex flex-col gap-4">
            {release.sections.map((section) => (
              <div key={section.title}>
                <p className="text-small font-semibold text-fg">{section.title}</p>
                <ul className="mt-2 flex flex-col gap-2">
                  {section.items.map((item) => (
                    <li
                      key={item}
                      className={BULLET}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** What's new: each version with its highlights (`src/content/whats-new.ts`), newest first. */
export function Highlights() {
  return (
    <div className="mt-5 flex flex-col gap-4">
      {getReleases().map(({ version, isoDate }, i) => {
        const { title, text, items } = HIGHLIGHTS[version];
        return (
          <article key={version} className="rounded-xl border border-line bg-surface p-6">
            <p className="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
              <span className="font-semibold text-fg">{version}</span>
              <time dateTime={isoDate}>{formatReleaseDate(isoDate)}</time>
              {i === 0 && <Badge>{resources.changelog.latest}</Badge>}
            </p>
            <h3 className="mt-3 text-h5 font-semibold text-fg">{title}</h3>
            <p className="mt-1 text-small text-fg-muted">{text}</p>
            <ul className="mt-4 flex flex-col gap-2">
              {items.map((item) => (
                <li key={item} className={BULLET}>
                  {item}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
