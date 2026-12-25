import { AreaChart } from "@/components/ui/area-chart";
import { BarChart } from "@/components/ui/bar-chart";
import { BoxPlot } from "@/components/ui/box-plot";
import { BulletChart } from "@/components/ui/bullet-chart";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { DonutChart } from "@/components/ui/donut-chart";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { RadarChart } from "@/components/ui/radar-chart";
import { RadialChart } from "@/components/ui/radial-chart";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { ScatterChart } from "@/components/ui/scatter-chart";
import { Sparkline } from "@/components/ui/sparkline";
import { Treemap } from "@/components/ui/treemap";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { chartsDemo as c } from "@/content/charts-demo";
import { preview as copy } from "@/content/preview";
import { PreviewSection } from "./preview-ui";

const s = copy.sections;
const ROW = "flex flex-wrap items-start gap-6";

/** Charts: the 16 components of the sixth wave of new components. */
export function ChartsPreview() {
  return (
    <>
      <PreviewSection id="area-chart" title={s.areaChart.title}>
        <div className={ROW}>
          <AreaChart {...c.area} />
          <AreaChart {...c.areaTwo} />
          <AreaChart {...c.areaStacked} />
        </div>
      </PreviewSection>
      <PreviewSection id="bar-chart" title={s.barChart.title}>
        <div className={ROW}>
          <BarChart {...c.bar} />
          <BarChart {...c.barStacked} />
        </div>
      </PreviewSection>
      <PreviewSection id="donut-chart" title={s.donutChart.title}>
        <div className={ROW}>
          <DonutChart {...c.donut} />
        </div>
      </PreviewSection>
      <PreviewSection id="sparkline" title={s.sparkline.title}>
        <div className={ROW}>
          {(["line", "area", "bar"] as const).map((type) => (
            <Sparkline key={type} type={type} aria-label={`${s.sparkline.title} (${type})`} data={c.sparkline} />
          ))}
        </div>
      </PreviewSection>
      <PreviewSection id="radar-chart" title={s.radarChart.title}>
        <div className={ROW}>
          <RadarChart {...c.radar} />
        </div>
      </PreviewSection>
      <PreviewSection id="radial-chart" title={s.radialChart.title}>
        <div className={ROW}>
          <RadialChart {...c.radial} />
        </div>
      </PreviewSection>
      <PreviewSection id="scatter-chart" title={s.scatterChart.title}>
        <div className={ROW}>
          <ScatterChart {...c.scatter} />
        </div>
      </PreviewSection>
      <PreviewSection id="heatmap" title={s.heatmap.title}>
        <div className={ROW}>
          <Heatmap {...c.heatmap} />
          <Heatmap {...c.heatmapValues} />
        </div>
      </PreviewSection>
      <PreviewSection id="funnel-chart" title={s.funnelChart.title}>
        <div className={ROW}>
          <FunnelChart {...c.funnel} />
        </div>
      </PreviewSection>
      <PreviewSection id="gauge-chart" title={s.gaugeChart.title}>
        <div className={ROW}>
          <GaugeChart {...c.gauge} />
          <GaugeChart {...c.gaugePlain} />
        </div>
      </PreviewSection>
      <PreviewSection id="treemap" title={s.treemap.title}>
        <div className={ROW}>
          <Treemap {...c.treemap} />
        </div>
      </PreviewSection>
      <PreviewSection id="waterfall-chart" title={s.waterfallChart.title}>
        <div className={ROW}>
          <WaterfallChart {...c.waterfall} />
        </div>
      </PreviewSection>
      <PreviewSection id="sankey-chart" title={s.sankeyChart.title}>
        <div className={ROW}>
          <SankeyChart {...c.sankey} />
        </div>
      </PreviewSection>
      <PreviewSection id="candlestick-chart" title={s.candlestickChart.title}>
        <div className={ROW}>
          <CandlestickChart {...c.candlestick} />
        </div>
      </PreviewSection>
      <PreviewSection id="bullet-chart" title={s.bulletChart.title}>
        <div className={ROW}>
          <BulletChart {...c.bullet} />
        </div>
      </PreviewSection>
      <PreviewSection id="box-plot" title={s.boxPlot.title}>
        <div className={ROW}>
          <BoxPlot {...c.box} />
        </div>
      </PreviewSection>
    </>
  );
}
