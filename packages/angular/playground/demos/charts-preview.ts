import { Component } from "@angular/core";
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
import { PreviewSection } from "./preview-section";

const s = copy.sections;

const ROW = "flex flex-wrap items-start gap-6";

@Component({
  selector: "app-charts-preview",
  imports: [
    AreaChart,
    BarChart,
    BoxPlot,
    BulletChart,
    CandlestickChart,
    DonutChart,
    FunnelChart,
    GaugeChart,
    Heatmap,
    PreviewSection,
    RadarChart,
    RadialChart,
    SankeyChart,
    ScatterChart,
    Sparkline,
    Treemap,
    WaterfallChart,
  ],
  host: { class: "contents" },
  template: `
    <app-preview-section id="area-chart" [title]="s.areaChart.title">
      <div [class]="ROW">
        <figure
          liteAreaChart
          [title]="c.area.title"
          [description]="c.area.description"
          [series]="c.area.series"
          [data]="c.area.data"
        ></figure>
        <figure
          liteAreaChart
          [title]="c.areaTwo.title"
          [description]="c.areaTwo.description"
          [series]="c.areaTwo.series"
          [data]="c.areaTwo.data"
        ></figure>
        <figure
          liteAreaChart
          [title]="c.areaStacked.title"
          [stacked]="c.areaStacked.stacked"
          [series]="c.areaStacked.series"
          [data]="c.areaStacked.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="bar-chart" [title]="s.barChart.title">
      <div [class]="ROW">
        <figure liteBarChart [title]="c.bar.title" [description]="c.bar.description" [series]="c.bar.series" [data]="c.bar.data"></figure>
        <figure
          liteBarChart
          [title]="c.barStacked.title"
          [layout]="c.barStacked.layout"
          [format]="c.barStacked.format"
          [series]="c.barStacked.series"
          [data]="c.barStacked.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="donut-chart" [title]="s.donutChart.title">
      <div [class]="ROW">
        <figure
          liteDonutChart
          [title]="c.donut.title"
          [description]="c.donut.description"
          [centerLabel]="c.donut.centerLabel"
          [data]="c.donut.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="sparkline" [title]="s.sparkline.title">
      <div [class]="ROW">
        @for (type of ["line", "area", "bar"]; track type) {
          <span liteSparkline [type]="type" [aria-label]="s.sparkline.title + ' (' + type + ')'" [data]="c.sparkline"></span>
        }
      </div>
    </app-preview-section>
    <app-preview-section id="radar-chart" [title]="s.radarChart.title">
      <div [class]="ROW">
        <figure
          liteRadarChart
          [title]="c.radar.title"
          [description]="c.radar.description"
          [max]="c.radar.max"
          [series]="c.radar.series"
          [data]="c.radar.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="radial-chart" [title]="s.radialChart.title">
      <div [class]="ROW">
        <figure liteRadialChart [title]="c.radial.title" [description]="c.radial.description" [data]="c.radial.data"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="scatter-chart" [title]="s.scatterChart.title">
      <div [class]="ROW">
        <figure
          liteScatterChart
          [title]="c.scatter.title"
          [xLabel]="c.scatter.xLabel"
          [yLabel]="c.scatter.yLabel"
          [xFormat]="c.scatter.xFormat"
          [series]="c.scatter.series"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="heatmap" [title]="s.heatmap.title">
      <div [class]="ROW">
        <figure
          liteHeatmap
          [title]="c.heatmap.title"
          [description]="c.heatmap.description"
          [columns]="c.heatmap.columns"
          [rows]="c.heatmap.rows"
        ></figure>
        <figure
          liteHeatmap
          [title]="c.heatmapValues.title"
          [description]="c.heatmapValues.description"
          [showValues]="c.heatmapValues.showValues"
          [format]="c.heatmapValues.format"
          [columns]="c.heatmapValues.columns"
          [rows]="c.heatmapValues.rows"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="funnel-chart" [title]="s.funnelChart.title">
      <div [class]="ROW">
        <figure liteFunnelChart [title]="c.funnel.title" [description]="c.funnel.description" [data]="c.funnel.data"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="gauge-chart" [title]="s.gaugeChart.title">
      <div [class]="ROW">
        <figure
          liteGaugeChart
          [title]="c.gauge.title"
          [description]="c.gauge.description"
          [value]="c.gauge.value"
          [zones]="c.gauge.zones"
        ></figure>
        <figure liteGaugeChart [title]="c.gaugePlain.title" [value]="c.gaugePlain.value" [max]="c.gaugePlain.max"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="treemap" [title]="s.treemap.title">
      <div [class]="ROW">
        <figure
          liteTreemap
          [title]="c.treemap.title"
          [description]="c.treemap.description"
          [format]="c.treemap.format"
          [data]="c.treemap.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="waterfall-chart" [title]="s.waterfallChart.title">
      <div [class]="ROW">
        <figure liteWaterfallChart [title]="c.waterfall.title" [format]="c.waterfall.format" [data]="c.waterfall.data"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="sankey-chart" [title]="s.sankeyChart.title">
      <div [class]="ROW">
        <figure liteSankeyChart [title]="c.sankey.title" [links]="c.sankey.links"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="candlestick-chart" [title]="s.candlestickChart.title">
      <div [class]="ROW">
        <figure
          liteCandlestickChart
          [title]="c.candlestick.title"
          [description]="c.candlestick.description"
          [format]="c.candlestick.format"
          [data]="c.candlestick.data"
        ></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="bullet-chart" [title]="s.bulletChart.title">
      <div [class]="ROW">
        <figure liteBulletChart [title]="c.bullet.title" [data]="c.bullet.data"></figure>
      </div>
    </app-preview-section>
    <app-preview-section id="box-plot" [title]="s.boxPlot.title">
      <div [class]="ROW">
        <figure liteBoxPlot [title]="c.box.title" [description]="c.box.description" [data]="c.box.data"></figure>
      </div>
    </app-preview-section>
  `,
})
export class ChartsPreview {
  protected readonly s = s;
  protected readonly ROW = ROW;
  protected readonly c = c;
}
