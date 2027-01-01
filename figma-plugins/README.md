# Lite Figma plugins

Ten free Figma plugins for Lite, built from the `Plugins / <Name> / Design` frames in the Lite Figma file. Every
window is 360 × 640, follows Figma's Light or Dark theme and has no network access.

| Folder | Plugin | What it does |
| --- | --- | --- |
| `theme-designer` | Lite Theme Designer | One brand color → Light and Dark `color/<role>` variables, with contrast checks |
| `token-export` | Lite Token Export | Local variables as CSS, a Tailwind CSS v4 `@theme`, or Lite token JSON, with opacity and time units kept |
| `contrast-check` | Lite Contrast Check | WCAG AA for every text in the selection, failing first, with the nearest passing Lite color |
| `detach-audit` | Lite Detach Audit | Detached instances and colors not bound to a variable, with a matching variable |
| `spacing-checker` | Lite Spacing Checker | Auto layout gaps and paddings off the Lite space scale, fixed to the nearest step |
| `file-cleanup` | Lite File Cleanup | Scan this page (hidden layers, empty frames) or all pages (plus unused local styles, and variables nothing uses and no library shares), then clean up; one undo restores them |
| `layer-renamer` | Lite Layer Renamer | Renames layers with a rule such as `{component}/{variant}/{state}`, previewed first |
| `state-generator` | Lite State Generator | Adds Hover, Pressed, Disabled and Focus variants to a component as a State property |
| `content-filler-id` | Lite Content Filler (ID) | Indonesian names, addresses, phone numbers and prices, never repeated |
| `font-switcher` | Lite Font Switcher | Every font in the selection, page or pages; switch one or more to another, all texts or only the ticked ones, with weights matched; redraw text that still shows old letters. Saves a version first |

Layout of a plugin: `manifest.json`, `icon.svg`, `src/` (`code.ts` main thread, `ui.ts` + `ui.html` window, pure
logic files), generated `code.js` and `ui.html`, and `assets/` (listing icon, cover, carousel). `shared/` holds the
window shell, the helpers and the Lite select (never a native `<select>`: the system draws its list). Build with `npm run plugins:build` (see DEVELOPMENT.md, "Figma plugins"); never edit the
generated files.

To try one in Figma: Plugins → Development → Import plugin from manifest…, then pick the plugin's `manifest.json`.
