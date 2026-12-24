import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

const FAMILY = [
  { name: "Lite Icons", url: SITE.ecosystem.liteIcons },
  { name: "Lite Logos", url: SITE.ecosystem.liteLogos },
  { name: "Lite Fonts", url: SITE.ecosystem.liteFonts },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-360 flex-col gap-4 px-5 py-8 text-small text-fg-muted sm:px-8 xl:px-20 md:flex-row md:items-center md:justify-between">
        <nav aria-label={copy.footer.ecosystem} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-fg-muted">{copy.footer.ecosystem}</span>
          {FAMILY.map((item) =>
            item.url ? (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener"
                className="rounded-sm text-link underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-current"
              >
                {item.name}
                <span className="sr-only"> {copy.footer.newTab}</span>
              </a>
            ) : (
              <span key={item.name}>
                {item.name} <span className="text-fg-muted">({copy.footer.soon})</span>
              </span>
            ),
          )}
        </nav>
        <p className="text-fg-muted">
          © {new Date().getFullYear()} {SITE.name} · {copy.footer.credit} {SITE.author}
        </p>
      </div>
    </footer>
  );
}
