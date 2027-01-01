import { openWindow, post, route, selectNodes } from "../../shared/main";
import { draw, drawFonts, drawPair } from "./samples";
import { findStale, redraw } from "./redraw";
import { findFonts, sendTexts, switchFont } from "./switch";
import type { Include, Mode, Page, Sample, Scope } from "./types";
import { forgetFonts, job, Stopped } from "./work";

openWindow();
// Hidden layers of an instance follow its component, and skipping them makes big files much faster.
figma.skipInvisibleInstanceChildren = true;

/** The pages to tick. Names only: no page is opened for this. Dividers are left out. */
function sendPages() {
  const pages: Page[] = figma.root.children.filter((p) => !p.isPageDivider).map((p) => ({ id: p.id, name: p.name, current: p === figma.currentPage }));
  post("pages", { pages });
}
/** How much is selected, and the font of the first text in it: a way to look for a font without knowing its name. */
function sendSelection() {
  const { selection } = figma.currentPage;
  const text = selection.find((n): n is TextNode => n.type === "TEXT");
  let font = "";
  if (text) {
    const name = text.fontName === figma.mixed ? text.getRangeFontName(0, 1) : text.fontName;
    if (name !== figma.mixed) font = name.family;
  }
  post("selection", { count: selection.length, font });
}

let lastScan = 0;

/** One job at a time. Stopping one that has changed nothing goes back to the start. */
async function run(work: () => Promise<void>) {
  if (job.running) return;
  job.running = true;
  job.stop = false;
  try {
    await work();
  } catch (e) {
    if (e instanceof Stopped) post("stopped");
    else throw e;
  } finally {
    job.running = false;
  }
}

route({
  ready() {
    sendPages();
    sendSelection();
  },
  stop() {
    job.stop = true;
  },
  check: (msg) =>
    run(async () => {
      forgetFonts();
      const [scope, pages] = [msg.scope as Scope, msg.pages as string[]];
      if ((msg.mode as Mode) === "switch") {
        const fonts = await findFonts(scope, pages);
        lastScan = fonts.scan;
        post("fonts", fonts);
        // After the texts, so the samples never hold up the list.
        void sendTexts((data) => post("texts", data)).then(() =>
          drawFonts(fonts.used.map((f) => ({ family: f.family, style: f.available ? f.styles[0].name : null })), () => lastScan === fonts.scan, (family, shape) => post("sample", { scan: fonts.scan, family, shape })),
        );
      } else {
        const found = await findStale(scope, pages);
        post("stale", { found, after: found.sample && (await draw(found.sample.text, found.sample.font)) });
        // No scan has the number 0, so these are for this list.
        lastScan = 0;
        void drawFonts(found.fonts, () => lastScan === 0, (family, shape) => post("sample", { scan: 0, family, shape }));
      }
    }),
  switch: (msg) =>
    run(async () => post("result", { result: await switchFont(msg.from as string[], msg.to as string, msg.styles as Record<string, string>, msg.include as Include, msg.only as string[] | null) })),
  redraw: (msg) => run(async () => post("result", { result: await redraw(msg.families as string[], msg.instances as boolean) })),
  async preview(msg) {
    post("preview", { ask: msg.ask as number, ...(await drawPair(msg.sample as Sample)) });
  },
  async show(msg) {
    if (!(await selectNodes([msg.id as string]))) figma.notify("This layer is no longer in the file");
  },
});

figma.on("selectionchange", sendSelection);
figma.on("currentpagechange", () => {
  sendPages();
  sendSelection();
});
