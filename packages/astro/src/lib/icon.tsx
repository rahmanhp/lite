/** @jsxImportSource preact */
import type { VNode } from "preact";
import type { ComponentProps } from "@/lib/props";
import type { IconData } from "@/lib/content";
import { useId } from "@/lib/id";

/** Lite Icons for the Preact parts, from the SVG data in `@liteds/icons`. The `.astro` parts use `@liteds/icons-astro`. */
export type LiteIconProps = Omit<ComponentProps<"svg">, "size" | "color" | "children"> & {
  size?: number | string;
  color?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
};
export type LiteIcon = (props: LiteIconProps) => VNode;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** An icon from its data. `size` is the width and the height. */
export function Icon({ data, size = 24, color = "currentColor", title, ...props }: LiteIconProps & { data: IconData }) {
  // Masks get ids unique to this icon, so several can share a page.
  const id = `${useId()}-`;
  const body = data.replace(/id="([^"]+)"/g, `id="${id}$1"`).replace(/url\(#/g, `url(#${id}`);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
      {...props}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${escape(title)}</title>` : "") + body }}
    />
  );
}

export const createIcon =
  (data: IconData): LiteIcon =>
  (props) => <Icon data={data} {...props} />;
