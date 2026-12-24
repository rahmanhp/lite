import { en as copy } from "@/content/en";

/**
 * The Lite logo, color Auto (Figma `Logo`, Product=Lite, Color=Auto): the mark follows `fg`, the L inside it `bg`
 * with its foot in `primary`, and the wordmark `fg`, so it switches with Light and Dark. The wordmark is
 * Lite Sans SemiBold as outlines.
 */
export function SiteLogo({ className = "h-6 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 59 24" role="img" aria-label={copy.logo} className={className}>
      <rect width="24" height="24" rx="6" className="fill-fg" />
      <path d="M8.5 6V18L10.4236 16.1167V6H8.5Z" className="fill-bg" />
      <path d="M15.5 18V16.1167H10.4236L8.5 18H15.5Z" className="fill-primary" />
      <g className="fill-fg">
        <path d="M32 17.86L32 6.16L33.7 6.16L33.7 16.26L39 16.26L39 17.86L32 17.86Z" />
        <path d="M42.02 6.83Q42.02 7.22 41.74 7.5Q41.46 7.78 41.07 7.78Q40.68 7.78 40.4 7.5Q40.12 7.22 40.12 6.83Q40.12 6.43 40.4 6.15Q40.68 5.88 41.07 5.88Q41.46 5.88 41.74 6.15Q42.02 6.43 42.02 6.83ZM40.22 17.86L40.22 9.08L41.92 9.08L41.92 17.86L40.22 17.86Z" />
        <path d="M49.06 17.86Q48.24 18.02 47.44 18Q46.65 17.97 46.02 17.69Q45.39 17.4 45.07 16.79Q44.79 16.25 44.77 15.69Q44.75 15.13 44.75 14.41L44.75 7.84L46.45 6.65L46.45 14.32Q46.45 14.85 46.46 15.24Q46.47 15.63 46.63 15.9Q46.92 16.4 47.56 16.47Q48.2 16.55 49.06 16.42L49.06 17.86ZM43.07 10.45L43.07 9.08L49.06 9.08L49.06 10.45L43.07 10.45Z" />
        <path d="M54.07 18.1Q52.76 18.1 51.77 17.53Q50.79 16.95 50.24 15.93Q49.69 14.9 49.69 13.55Q49.69 12.11 50.23 11.06Q50.77 10 51.73 9.42Q52.7 8.84 53.98 8.84Q55.32 8.84 56.27 9.46Q57.21 10.09 57.68 11.23Q58.14 12.38 58.05 13.95L56.35 13.95L56.35 13.33Q56.33 11.81 55.77 11.08Q55.21 10.35 54.05 10.35Q52.78 10.35 52.13 11.15Q51.49 11.95 51.49 13.47Q51.49 14.91 52.13 15.71Q52.78 16.5 53.98 16.5Q54.78 16.5 55.36 16.14Q55.94 15.78 56.27 15.37L57.93 15.37Q57.42 16.81 56.38 17.46Q55.34 18.1 54.07 18.1ZM50.94 13.95L50.94 12.63L57.2 12.63L57.2 13.95L50.94 13.95Z" />
      </g>
    </svg>
  );
}
