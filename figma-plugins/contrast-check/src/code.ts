import { formatRatio, nearestPassing, type Rgb } from "@/lib/tools/color";
import { hex, layerPath, openWindow, post, route, selectNodes, solidOf, walk } from "../../shared/main";
import { checkText } from "./contrast";

openWindow();

const WHITE: Rgb = { r: 1, g: 1, b: 1 };
const WEIGHT: Record<string, number> = { thin: 100, extralight: 200, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
const weightOf = (style: string) => WEIGHT[style.toLowerCase().replace(/[\s-]|italic/g, "")] ?? 400;

/** The color behind a node: the nearest ancestor with a visible fill, else the page background. */
function backgroundOf(node: SceneNode): { color: Rgb; image: boolean } {
  let n: BaseNode | null = node.parent;
  while (n && n.type !== "PAGE" && n.type !== "DOCUMENT") {
    if ("fills" in n && n.fills !== figma.mixed && (n as GeometryMixin).fills) {
      const fills = (n as GeometryMixin).fills as ReadonlyArray<Paint>;
      const top = [...fills].reverse().find((p) => p.visible !== false);
      if (top && top.type !== "SOLID") return { color: WHITE, image: true };
      if (top && top.type === "SOLID" && (top.opacity ?? 1) >= 0.99) return { color: top.color, image: false };
    }
    n = n.parent;
  }
  const page = n && n.type === "PAGE" ? solidOf(n.backgrounds) : null;
  return { color: page ? page.color : WHITE, image: false };
}

type Result = { id: string; name: string; detail: string; ratio: number; pass: boolean; label: string };

function check() {
  const selection = figma.currentPage.selection;
  const results: Result[] = [];
  let images = 0;
  for (const node of walk(selection)) {
    if (node.type !== "TEXT" || !node.visible || !node.characters.trim()) continue;
    const bg = backgroundOf(node);
    if (bg.image) {
      images++;
      continue;
    }
    let worst: (ReturnType<typeof checkText> & { size: number; color: Rgb }) | null = null;
    for (const seg of node.getStyledTextSegments(["fontSize", "fontName", "fills"])) {
      const paint = solidOf(seg.fills);
      if (!paint) continue;
      const alpha = (paint.opacity ?? 1) * node.opacity;
      const result = checkText(paint.color, alpha, bg.color, seg.fontSize, weightOf(seg.fontName.style));
      if (!worst || result.ratio / result.min < worst.ratio / worst.min) worst = { ...result, size: seg.fontSize, color: paint.color };
    }
    if (!worst) continue;
    const fix = worst.pass ? null : nearestPassing(worst.color, bg.color, worst.min);
    results.push({
      id: node.id,
      name: layerPath(node),
      detail: `${formatRatio(worst.ratio)}:1 · ${hex(worst.color)} on ${hex(bg.color)} · needs ${worst.min}:1${fix ? ` · try ${fix.name}` : ""}`,
      ratio: worst.ratio,
      pass: worst.pass,
      label: worst.label,
    });
  }
  results.sort((a, b) => Number(a.pass) - Number(b.pass) || a.ratio - b.ratio);
  post("results", { results, images, selected: selection.length });
}

route({
  check,
  async select(msg) {
    await selectNodes(msg.ids as string[]);
  },
});
figma.on("selectionchange", check);
check();
