/**
 * Shows how a font looks. The window can't draw it itself: it only knows the fonts installed on this computer, and most of
 * Figma's fonts are not. So Figma draws the words in a loose text, which is removed at once, and only the shapes are sent.
 */
import type { Sample, Shape } from "./types";
import { load } from "./work";

const SIZE = 24;

export const shapesOf = (node: TextNode, scale = 1): Shape => ({
  width: node.width * scale,
  height: node.height * scale,
  scale,
  paths: node.fillGeometry.map((g) => ({ d: g.data, evenodd: g.windingRule === "EVENODD" })).filter((p) => p.d),
});
/** A text on one line, in the size of the samples. Null for one that is too long or has several sizes. */
export function asDrawn(node: TextNode): Shape | null {
  const { fontSize, characters, height } = node;
  if (fontSize === figma.mixed || characters.length > 28 || /\n/.test(characters) || height > fontSize * 2 || node.fontName === figma.mixed) return null;
  const shape = shapesOf(node, SIZE / fontSize);
  return shape.paths.length ? shape : null;
}

/** The letters as shapes, or null when this computer doesn't have the font. */
export async function draw(text: string, font: FontName): Promise<Shape | null> {
  if (await load(font)) return null;
  let node: TextNode | undefined;
  try {
    node = figma.createText();
    node.fontName = font;
    node.fontSize = SIZE;
    node.characters = text;
    const shape = shapesOf(node);
    return shape.paths.length ? shape : null;
  } catch {
    // For example in a file this person can only view.
    return null;
  } finally {
    node?.remove();
  }
}

/** "Aa" in the most used weight of each font, one by one as they load. `current` says whether the list is still shown. */
export async function drawFonts(fonts: readonly { family: string; style: string | null }[], current: () => boolean, send: (family: string, shape: Shape | null) => void) {
  await Promise.all(
    fonts.map(async ({ family, style }) => {
      const shape = style ? await draw("Aa", { family, style }) : null;
      if (current()) send(family, shape);
    }),
  );
}

/** The same words in the old and the new font. */
export async function drawPair({ text, from, to }: Sample) {
  return { from: await draw(text, from), to: to && (await draw(text, to)) };
}
