import { ANDROID_PREVIEWS } from "@/components/docs/previews/android";
import { IOS_PREVIEWS } from "@/components/docs/previews/ios";
import { MACOS_PREVIEWS } from "@/components/docs/previews/macos";
import { WINDOWS_PREVIEWS } from "@/components/docs/previews/windows";
import { type ComponentPage, componentPages } from "@/content/component-pages";
import { nativePages, SAME_AS } from "@/content/native-pages";
import { type DocEntry, READY_DOCS } from "./docs-nav";

/** Components with a drawing for one platform are a control of that platform; the others look like on the web. */
const OWN = { ...IOS_PREVIEWS, ...MACOS_PREVIEWS, ...ANDROID_PREVIEWS, ...WINDOWS_PREVIEWS };

export const looksLikeWeb = ({ platform, slug }: DocEntry) => !(`${platform}/${slug}` in OWN);

/** What `src/content` says about the component of a page. */
export function pageOf(entry: DocEntry): ComponentPage | undefined {
  return looksLikeWeb(entry) ? componentPages[entry.slug] : (nativePages[`${entry.platform}/${entry.slug}`] ?? nativePages[entry.slug]);
}

/** The page of a component, or of what the platform has in its place. */
export function componentOn(platform: DocEntry["platform"], slug: string) {
  const find = (name?: string) => READY_DOCS.find((one) => one.kind === "component" && one.platform === platform && one.slug === name);
  return find(slug) ?? find(SAME_AS[platform!]?.[slug]);
}
