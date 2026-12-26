<script setup lang="ts">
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
import PreviewSection from "./PreviewSection.vue";

const s = copy.sections;

const ROW = "flex flex-wrap items-start gap-6";

/** Charts: the 16 components of the sixth wave of new components. */
</script>

<template>
  <PreviewSection id="area-chart" :title="s.areaChart.title">
    <div :class="ROW">
      <AreaChart v-bind="c.area" />
      <AreaChart v-bind="c.areaTwo" />
      <AreaChart v-bind="c.areaStacked" />
    </div>
  </PreviewSection>
  <PreviewSection id="bar-chart" :title="s.barChart.title">
    <div :class="ROW">
      <BarChart v-bind="c.bar" />
      <BarChart v-bind="c.barStacked" />
    </div>
  </PreviewSection>
  <PreviewSection id="donut-chart" :title="s.donutChart.title">
    <div :class="ROW">
      <DonutChart v-bind="c.donut" />
    </div>
  </PreviewSection>
  <PreviewSection id="sparkline" :title="s.sparkline.title">
    <div :class="ROW">
      <Sparkline
        v-for="type in ['line', 'area', 'bar'] as const"
        :key="type"
        :type="type"
        :aria-label="`${s.sparkline.title} (${type})`"
        :data="c.sparkline"
      />
    </div>
  </PreviewSection>
  <PreviewSection id="radar-chart" :title="s.radarChart.title">
    <div :class="ROW">
      <RadarChart v-bind="c.radar" />
    </div>
  </PreviewSection>
  <PreviewSection id="radial-chart" :title="s.radialChart.title">
    <div :class="ROW">
      <RadialChart v-bind="c.radial" />
    </div>
  </PreviewSection>
  <PreviewSection id="scatter-chart" :title="s.scatterChart.title">
    <div :class="ROW">
      <ScatterChart v-bind="c.scatter" />
    </div>
  </PreviewSection>
  <PreviewSection id="heatmap" :title="s.heatmap.title">
    <div :class="ROW">
      <Heatmap v-bind="c.heatmap" />
      <Heatmap v-bind="c.heatmapValues" />
    </div>
  </PreviewSection>
  <PreviewSection id="funnel-chart" :title="s.funnelChart.title">
    <div :class="ROW">
      <FunnelChart v-bind="c.funnel" />
    </div>
  </PreviewSection>
  <PreviewSection id="gauge-chart" :title="s.gaugeChart.title">
    <div :class="ROW">
      <GaugeChart v-bind="c.gauge" />
      <GaugeChart v-bind="c.gaugePlain" />
    </div>
  </PreviewSection>
  <PreviewSection id="treemap" :title="s.treemap.title">
    <div :class="ROW">
      <Treemap v-bind="c.treemap" />
    </div>
  </PreviewSection>
  <PreviewSection id="waterfall-chart" :title="s.waterfallChart.title">
    <div :class="ROW">
      <WaterfallChart v-bind="c.waterfall" />
    </div>
  </PreviewSection>
  <PreviewSection id="sankey-chart" :title="s.sankeyChart.title">
    <div :class="ROW">
      <SankeyChart v-bind="c.sankey" />
    </div>
  </PreviewSection>
  <PreviewSection id="candlestick-chart" :title="s.candlestickChart.title">
    <div :class="ROW">
      <CandlestickChart v-bind="c.candlestick" />
    </div>
  </PreviewSection>
  <PreviewSection id="bullet-chart" :title="s.bulletChart.title">
    <div :class="ROW">
      <BulletChart v-bind="c.bullet" />
    </div>
  </PreviewSection>
  <PreviewSection id="box-plot" :title="s.boxPlot.title">
    <div :class="ROW">
      <BoxPlot v-bind="c.box" />
    </div>
  </PreviewSection>
</template>
