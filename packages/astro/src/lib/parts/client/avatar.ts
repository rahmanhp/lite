import { behavior, part } from "@/lib/browser/behavior";

/** The picture of an avatar makes way for the initials when it can't be loaded. */
behavior("avatar", (root) => {
  const image = part(root, "avatar-image") as HTMLImageElement | undefined;
  const fallback = part(root, "avatar-fallback");
  if (!image) return;
  const show = (loaded: boolean) => {
    image.hidden = !loaded;
    if (fallback) fallback.hidden = loaded;
  };
  if (image.complete && !image.naturalWidth) show(false);
  image.addEventListener("error", () => show(false));
  image.addEventListener("load", () => show(true));
});
