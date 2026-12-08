import { SITE } from "@/lib/site";

/** Placeholder logo until the real one: a small rounded blue square, then the wordmark "Lite". */
export function SiteLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-h5 text-fg">
      <span aria-hidden="true" className="size-5 rounded-sm bg-primary" />
      {SITE.shortName}
    </span>
  );
}
