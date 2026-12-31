import { Badge } from "@/components/ui/badge";
import { en as copy } from "@/content/en";
import { HIGHLIGHTS } from "@/content/whats-new";
import { docHref } from "@/lib/docs-nav";
import { formatReleaseDate, getReleases } from "@/lib/release";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.news;

/** Figma `Section / What's new`: the newest three versions, from `CHANGELOG.md` and `src/content/whats-new.ts`. */
export function News() {
  return (
    <HomeSection id="news" eyebrow={t.eyebrow} title={t.title} aside={<ArrowLink href={docHref("resources/changelog")}>{t.link}</ArrowLink>}>
      <ul className="grid gap-6 md:grid-cols-3">
        {getReleases().slice(0, 3).map(({ version, isoDate }) => (
          <li key={version} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-8">
            <p className="flex items-center gap-2 text-caption text-fg-muted">
              <Badge variant="secondary" className="font-normal">
                {version}
              </Badge>
              <time dateTime={isoDate}>{formatReleaseDate(isoDate)}</time>
            </p>
            <h3 className="text-h4 text-fg">{HIGHLIGHTS[version].title}</h3>
            <p className="text-small text-fg-muted">{HIGHLIGHTS[version].text}</p>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
