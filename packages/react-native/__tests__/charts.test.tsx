import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AreaChart } from "@/components/ui/area-chart";
import { LiteProvider } from "@/lib/theme";
import { charts } from "../gallery/demos/charts";

const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 180 } } };
const action = (actionName: string) => ({ nativeEvent: { actionName } });

/** The marks are drawn once a plot knows its size, which only happens on a device: here the test says it. */
test.each(Object.keys(charts))("%s draws its marks and reads them out", async (name) => {
  const Demo = charts[name as keyof typeof charts];
  await render(<Demo />, { wrapper: LiteProvider });
  for (const plot of screen.queryAllByRole("slider")) {
    await fireEvent(plot, "layout", layout);
    await fireEvent(plot, "accessibilityAction", action("increment"));
    expect(plot.props["aria-valuetext"] ?? plot.props.accessibilityValue?.text).toMatch(/.+: .+/);
  }
  expect(JSON.stringify(screen.toJSON())).not.toMatch(/NaN|undefined|Infinity/);
});

test("a screen reader moves through the points and stops at the ends", async () => {
  await render(<AreaChart title="Visitors" series={["This year"]} data={[{ label: "Jan", values: [10] }, { label: "Feb", values: [20] }]} />, { wrapper: LiteProvider });
  const plot = screen.getByRole("slider");
  await fireEvent(plot, "layout", layout);
  for (const [step, text] of [["increment", "Jan: 10"], ["increment", "Feb: 20"], ["increment", "Feb: 20"], ["decrement", "Jan: 10"]] as const) {
    await act(() => fireEvent(plot, "accessibilityAction", action(step)));
    expect(screen.getByRole("slider", { value: { text } })).toBeTruthy();
  }
});
