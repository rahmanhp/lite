import {
  BellStrokeIcon,
  CalendarStrokeIcon,
  CheckCircleStrokeIcon,
  CodeStrokeIcon,
  ColorPaletteStrokeIcon,
  CopyStrokeIcon,
  CubeStrokeIcon,
  FileStrokeIcon,
  GridFourStrokeIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  InfoStrokeIcon,
  LayoutStrokeIcon,
  MagnifyingStrokeIcon,
  MenuStrokeIcon,
  MoonStrokeIcon,
  SparkleStrokeIcon,
  StarStrokeIcon,
  UploadStrokeIcon,
  WarningCircleStrokeIcon,
} from "@liteds/icons-react";
import { Badge } from "@/components/ui/badge";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";
import { ArrowLink, HomeSection } from "./section";

const t = copy.home.ecosystem;

const ICONS = [
  HomeStrokeIcon, MagnifyingStrokeIcon, BellStrokeIcon, HeartStrokeIcon, StarStrokeIcon, CalendarStrokeIcon, FileStrokeIcon, UploadStrokeIcon, CopyStrokeIcon, InfoStrokeIcon,
  WarningCircleStrokeIcon, CheckCircleStrokeIcon, ColorPaletteStrokeIcon, CodeStrokeIcon, LayoutStrokeIcon, SparkleStrokeIcon, CubeStrokeIcon, GridFourStrokeIcon, MoonStrokeIcon, MenuStrokeIcon,
];

/** What a product holds: a large count and its tags. */
function Sample({ count, countLabel, tags }: { count: string; countLabel: string; tags: readonly string[] }) {
  return (
    <div className="flex flex-col justify-center gap-2 rounded-xl border border-line bg-bg p-6 lg:min-h-52">
      <p className="flex flex-col gap-1">
        <span className="text-display-section-mobile text-fg md:text-display-section-laptop">{count}</span>
        <span className="text-body text-fg-muted">{countLabel}</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag}>
            <Badge variant="outline" size="md" className="font-normal">
              {tag}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Figma `Section / Lite ecosystem`: Lite Icons, Lite Logos and Lite Fonts, each with a sample and a link to its site. */
export function Ecosystem() {
  return (
    <HomeSection id="ecosystem" eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-10">
          <div aria-hidden="true" className="grid grid-cols-5 content-center gap-y-6 rounded-xl border border-line bg-bg p-6 text-fg sm:grid-cols-10 lg:min-h-52 [&_svg]:size-5">
            {ICONS.map((Icon, i) => (
              <Icon key={i} />
            ))}
          </div>
          <h3 className="mt-4 text-h2 text-fg">{t.icons.title}</h3>
          <p className="text-body text-fg-muted">{t.icons.text}</p>
          <ArrowLink href={SITE.ecosystem.liteIcons} external className="mt-auto pt-6">
            {t.icons.link}
          </ArrowLink>
        </div>
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-10">
          <Sample {...t.logos} />
          <h3 className="mt-4 text-h2 text-fg">{t.logos.title}</h3>
          <p className="text-body text-fg-muted">{t.logos.text}</p>
          {SITE.ecosystem.liteLogos ? (
            <ArrowLink href={SITE.ecosystem.liteLogos} external className="mt-auto pt-6">
              {t.logos.link}
            </ArrowLink>
          ) : (
            <p className="mt-auto pt-6 text-body font-medium text-fg-muted">{t.logos.soon}</p>
          )}
        </div>
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-10 lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-x-20">
          <Sample {...t.fonts} />
          <div className="flex flex-col gap-4">
            <h3 className="mt-4 text-h2 text-fg lg:mt-0">{t.fonts.title}</h3>
            <p className="text-body text-fg-muted">{t.fonts.text}</p>
            <ArrowLink href={SITE.ecosystem.liteFonts} external className="mt-auto pt-6">
              {t.fonts.link}
            </ArrowLink>
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
