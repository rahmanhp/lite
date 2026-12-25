// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { chartsDemo as demo } from "@/content/charts-demo";
import { AreaChart } from "../area-chart";
import { BarChart } from "../bar-chart";
import { BoxPlot } from "../box-plot";
import { BulletChart } from "../bullet-chart";
import { CandlestickChart } from "../candlestick-chart";
import { axisFormatter, niceTicks, seriesTone } from "../chart-utils";
import { DonutChart } from "../donut-chart";
import { FunnelChart } from "../funnel-chart";
import { GaugeChart } from "../gauge-chart";
import { Heatmap } from "../heatmap";
import { RadarChart } from "../radar-chart";
import { RadialChart } from "../radial-chart";
import { SankeyChart } from "../sankey-chart";
import { ScatterChart } from "../scatter-chart";
import { Sparkline } from "../sparkline";
import { Treemap } from "../treemap";
import { WaterfallChart } from "../waterfall-chart";

afterEach(cleanup);

const plot = () => screen.getByRole("group");
const status = () => screen.getByRole("status").textContent;

describe("chart scales", () => {
  it("makes round ticks that cover the values", () => {
    expect(niceTicks(0, 88)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(-12, 30)).toEqual([-20, 0, 20, 40]);
    expect(niceTicks(3.1, 4.8)).toEqual([3, 3.5, 4, 4.5, 5]);
    expect(niceTicks(0, 0)).toEqual([0, 1]);
    expect(niceTicks(5, 5).at(-1)).toBeGreaterThanOrEqual(5);
    expect(niceTicks(Infinity, -Infinity)).toEqual([0, 1]);
  });

  it("shortens big numbers on the axis and turns the sixth series gray", () => {
    expect(axisFormatter({}, "en-US", 20000)(15000)).toBe("15K");
    expect(axisFormatter({}, "en-US", 9000)(7500)).toBe("7,500");
    expect(seriesTone(5)).toBe(seriesTone(9));
    expect(new Set([0, 1, 2, 3, 4, 5].map(seriesTone)).size).toBe(6);
  });
});

describe("every chart", () => {
  const charts = [
    ["AreaChart", <AreaChart key="" {...demo.areaTwo} />, 6],
    ["BarChart", <BarChart key="" {...demo.barStacked} />, 6],
    ["DonutChart", <DonutChart key="" {...demo.donut} />, 4],
    ["RadarChart", <RadarChart key="" {...demo.radar} />, 5],
    ["RadialChart", <RadialChart key="" {...demo.radial} />, 3],
    ["ScatterChart", <ScatterChart key="" {...demo.scatter} />, 13],
    ["Heatmap", <Heatmap key="" {...demo.heatmap} />, 5],
    ["FunnelChart", <FunnelChart key="" {...demo.funnel} />, 4],
    ["Treemap", <Treemap key="" {...demo.treemap} />, 8],
    ["WaterfallChart", <WaterfallChart key="" {...demo.waterfall} />, 6],
    ["SankeyChart", <SankeyChart key="" {...demo.sankey} />, 8],
    ["CandlestickChart", <CandlestickChart key="" {...demo.candlestick} />, 10],
    ["BulletChart", <BulletChart key="" {...demo.bullet} />, 3],
    ["BoxPlot", <BoxPlot key="" {...demo.box} />, 4],
  ] as const;

  it.each(charts)("%s has a table with every row and reads its values with the arrow keys", (_, chart, rows) => {
    const { container } = render(chart);
    expect(within(screen.getByRole("table")).getAllByRole("rowheader")).toHaveLength(rows);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    expect(status()).toBe("");
    fireEvent.focus(plot());
    const first = status();
    expect(first).not.toBe("");
    fireEvent.keyDown(plot(), { key: "ArrowRight" });
    expect(status()).not.toBe(first);
    fireEvent.keyDown(plot(), { key: "Home" });
    expect(status()).toBe(first);
    fireEvent.keyDown(plot(), { key: "Escape" });
    expect(status()).toBe("");
  });
});

describe("single charts", () => {
  it("adds a total to stacked charts only", () => {
    const { rerender } = render(<BarChart {...demo.barStacked} />);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Name", "Starter", "Team", "Business", "Total"]);
    expect(screen.getByRole("row", { name: /Jan/ })).toHaveTextContent("$8,300");
    rerender(<BarChart {...demo.bar} />);
    expect(screen.queryByRole("columnheader", { name: "Total" })).toBeNull();
  });

  it("moves down one row in a heatmap", () => {
    render(<Heatmap {...demo.heatmap} />);
    fireEvent.focus(plot());
    fireEvent.keyDown(plot(), { key: "ArrowDown" });
    expect(status()).toBe("Tue, 9: 14");
    fireEvent.keyDown(plot(), { key: "ArrowUp" });
    fireEvent.keyDown(plot(), { key: "ArrowUp" });
    expect(status()).toBe("Mon, 9: 12");
  });

  it("shows a tooltip for the mark under the pointer", () => {
    const { container } = render(<DonutChart {...demo.donut} />);
    fireEvent.pointerMove(container.querySelector('[data-point="1"]')!);
    expect(container.querySelector('[data-slot="chart-tooltip"]')).toHaveTextContent("Direct2,640");
    fireEvent.pointerLeave(plot());
    expect(container.querySelector('[data-slot="chart-tooltip"]')).toBeNull();
  });

  it("adds up the changes of a waterfall", () => {
    render(<WaterfallChart {...demo.waterfall} />);
    expect(screen.getByRole("row", { name: /Refunds/ })).toHaveTextContent("Refunds-$2,600$39,900");
    expect(screen.getByRole("row", { name: /End/ })).toHaveTextContent("End$24,400$24,400");
  });

  it("does not hang on a loop in a Sankey", () => {
    render(
      <SankeyChart
        title="Loop"
        links={[
          { from: "A", to: "B", value: 1 },
          { from: "B", to: "A", value: 1 },
        ]}
      />,
    );
    expect(screen.getAllByRole("rowheader")).toHaveLength(2);
  });

  it("names the zone of a gauge", () => {
    render(<GaugeChart {...demo.gauge} />);
    expect(screen.getByRole("meter", { name: "Page speed" })).toHaveAttribute("aria-valuetext", "84, Good");
  });

  it("hides a sparkline without a name", () => {
    const { container, rerender } = render(<Sparkline data={demo.sparkline} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    rerender(<Sparkline data={demo.sparkline} aria-label="Up" />);
    expect(screen.getByRole("img", { name: "Up" })).toBeInTheDocument();
  });
});
