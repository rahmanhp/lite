import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { en as copy } from "@/content/en";
import { docHref } from "@/lib/docs-nav";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.news;

/** Figma `Section / What's new`: the latest three changelog entries. */
export function News() {
  return (
    <HomeSection id="news" eyebrow={t.eyebrow} title={t.title} aside={<ArrowLink href={docHref("resources/changelog")}>{t.link}</ArrowLink>}>
      <ul className="grid gap-6 md:grid-cols-3">
        {t.items.map((item) => (
          <li key={item.title} className="flex">
            <SpotlightCard className="flex-1 gap-3 rounded-xl bg-surface p-8">
            <p className="flex items-center gap-2 text-caption text-fg-muted">
              <Badge variant="secondary" className="font-normal">
                {item.tag}
              </Badge>
              <time dateTime={item.isoDate}>{item.date}</time>
            </p>
            <h3 className="text-h4 text-fg">{item.title}</h3>
            <p className="text-small text-fg-muted">{item.text}</p>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
