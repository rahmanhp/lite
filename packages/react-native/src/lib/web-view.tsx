import { WebView } from "react-native-webview";

export type PageProps = { src?: string; html?: string; title: string; onLoad: () => void; onError: () => void };

/** A page inside the app, with `react-native-webview`. */
export function Page({ src, html, title, onLoad, onError }: PageProps) {
  return <WebView accessibilityLabel={title} source={html === undefined ? { uri: src ?? "about:blank" } : { html }} onLoad={onLoad} onError={onError} style={{ flex: 1, backgroundColor: "transparent" }} />;
}
