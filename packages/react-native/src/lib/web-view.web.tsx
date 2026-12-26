import type { PageProps } from "./web-view";

export function Page({ src, html, title, onLoad }: PageProps) {
  return <iframe title={title} src={html === undefined ? src : undefined} srcDoc={html} sandbox="allow-scripts allow-forms" onLoad={onLoad} style={{ flex: 1, border: 0, width: "100%", height: "100%", background: "#fff" }} />;
}
