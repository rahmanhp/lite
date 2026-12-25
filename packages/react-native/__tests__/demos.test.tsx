import { render } from "@testing-library/react-native";
import { LiteProvider } from "@/lib/theme";
import { ToastProvider, ToastViewport } from "@/components/ui/toast";
import { demos } from "../gallery/demos";

/** Every example draws in Light and Dark, without a warning from React or React Native. */
describe.each(["light", "dark"] as const)("%s", (theme) => {
  test.each(Object.keys(demos))("%s", async (name) => {
    const complain = jest.spyOn(console, "error").mockImplementation(() => {});
    const Demo = demos[name]!;
    const { toJSON } = await render(
      <LiteProvider theme={theme}>
        <ToastProvider>
          <Demo />
          <ToastViewport />
        </ToastProvider>
      </LiteProvider>,
    );
    expect(toJSON()).not.toBeNull();
    expect(complain.mock.calls.map((call) => String(call[0]).slice(0, 300))).toEqual([]);
    complain.mockRestore();
  });
});
