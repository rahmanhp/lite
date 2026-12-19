import { openWindow, post, route, walk } from "../../shared/main";

openWindow();

const texts = () => [...walk(figma.currentPage.selection)].filter((n): n is TextNode => n.type === "TEXT" && !n.locked);

function read() {
  const layers = texts();
  post("selection", { count: layers.length, names: layers.slice(0, 3).map((l) => l.name) });
}

route({
  async fill(msg) {
    const values = msg.values as string[];
    const layers = texts();
    let filled = 0;
    let missing = 0;
    for (const [i, layer] of layers.entries()) {
      if (!values[i]) break;
      if (layer.hasMissingFont) {
        missing++;
        continue;
      }
      const fonts = layer.characters.length ? layer.getRangeAllFontNames(0, layer.characters.length) : [layer.fontName as FontName];
      await Promise.all(fonts.map((f) => figma.loadFontAsync(f)));
      layer.characters = values[i];
      filled++;
    }
    figma.commitUndo();
    figma.notify(`Filled ${filled} layer${filled === 1 ? "" : "s"}`);
    if (missing) post("error", { message: `${missing} layer${missing === 1 ? " uses a font" : "s use fonts"} this file is missing, so ${missing === 1 ? "it was" : "they were"} skipped.` });
  },
});
figma.on("selectionchange", read);
read();
