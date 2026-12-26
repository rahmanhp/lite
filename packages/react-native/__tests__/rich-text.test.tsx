import { edited, fromHtml, restyled, shownText, toHtml, turned } from "@/lib/rich-text";

const HTML = '<h2>Plan</h2><p>Live on <strong>Monday</strong>.</p><ul><li>One</li><li>Read the <a href="https://a.com/">guide</a></li></ul>';

test("reads and writes the same HTML", () => {
  expect(toHtml(fromHtml(HTML))).toBe(HTML);
  expect(toHtml(fromHtml(""))).toBe("");
  expect(toHtml(fromHtml('<p>a &amp; b<a href="javascript:x">c</a></p>'))).toBe("<p>a &amp; bc</p>");
});

test("typing keeps marks, continues lists and ends them", () => {
  const start = fromHtml("<ul><li>One</li></ul>");
  const more = edited(start, "•  One\n", {});
  expect(toHtml(more.draft)).toBe("<ul><li>One</li><li></li></ul>");
  const done = edited(more.draft, `${shownText(more.draft)}\n`, {});
  expect(toHtml(done.draft)).toBe("<ul><li>One</li></ul><p></p>");
  expect(toHtml(edited(fromHtml("<p>ab</p>"), "abc", { bold: true }).draft)).toBe("<p>ab<strong>c</strong></p>");
});

test("backspace on a marker makes a paragraph, and shortcuts make lists", () => {
  const item = fromHtml("<p>x</p><ul><li>One</li></ul>");
  expect(toHtml(edited(item, "x\n• One", {}).draft)).toBe("<p>x</p><p>One</p>");
  const list = edited(fromHtml("<p>-</p>"), "- ", {});
  expect(toHtml(list.draft)).toBe("<ul><li></li></ul>");
  expect(list.caret).toBe(0);
});

test("styles a selection and turns lines", () => {
  const draft = fromHtml("<p>one two</p>");
  expect(toHtml(restyled(draft, 4, 7, (marks) => ({ ...marks, italic: true })))).toBe("<p>one <em>two</em></p>");
  expect(toHtml(turned(turned(draft, 0, 0, "heading2"), 0, 0, "heading2"))).toBe("<p>one two</p>");
});
