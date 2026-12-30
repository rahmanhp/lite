/**
 * Runs after `next build`. The site is a static export (`out/`), and a static file can't answer 404 by itself, so on
 * production this removes `/preview`, the internal page that only exists on previews.
 */
import fs from "node:fs";

if (process.env.VERCEL_ENV === "production") {
  for (const path of ["out/preview", "out/preview.html", "out/preview.txt"]) fs.rmSync(path, { recursive: true, force: true });
}
