import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Share } from "react-native";
import { LiteProvider } from "@/lib/theme";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import { demos } from "../gallery/demos";

const ROLES = ["button", "checkbox", "switch", "radio", "tab", "menuitem", "option", "combobox", "togglebutton", "link", "treeitem"] as const;
type Found = ReturnType<typeof screen.getAllByRole>[number];
const name = (role: string, node: Found) => {
  const text = (one: Found | string): string => (typeof one === "string" ? one : (one.props["aria-label"] ?? one.props.accessibilityLabel ?? (one.children as (Found | string)[]).map(text).join(" ")));
  return `${role} ${text(node)}`;
};

jest.useFakeTimers();
// The share sheet belongs to the phone, and so does full screen (skipped below).
jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction", activityType: undefined });
/** Presses everything that can be pressed, one after the other, also what a press brings up. Nothing may break or complain. */
test.each(Object.keys(demos))("%s", async (demo) => {
  const complain = jest.spyOn(console, "error").mockImplementation(() => {});
  const Demo = demos[demo]!;
  await render(
    <LiteProvider theme="light">
      <ToastProvider>
        <Demo />
        <ToastViewport />
      </ToastProvider>
    </LiteProvider>,
  );
  const pressed = new Set<string>();
  for (let i = 0; i < 60; i += 1) {
    const next = ROLES.flatMap((role) => screen.queryAllByRole(role).map((node) => ({ node, key: name(role, node) }))).find((one) => !pressed.has(one.key));
    if (!next) break;
    pressed.add(next.key);
    if (next.key === "button Full screen") continue;
    const before = complain.mock.calls.length;
    try {
      await fireEvent.press(next.node);
      await act(async () => jest.advanceTimersByTime(400));
    } catch (error) {
      throw new Error(`After a press on "${next.key}": ${String(error).slice(0, 400)}`);
    }
    if (complain.mock.calls.length > before) throw new Error(`After a press on "${next.key}": ${String(complain.mock.calls[before]).slice(0, 400)}`);
  }
  complain.mockRestore();
});
