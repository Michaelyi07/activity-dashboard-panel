// 图表 option 构造器（纯函数，与渲染解耦，便于单元测试断言 option 内容）。
// 两组漏斗的每步标签由 funnelLabelFormatter 产出：`<人数>人 · <转化率>%`；
// 无下一步（conversionToNext === null）时只显示人数（单步漏斗边界：只渲染人数）。

import type { FunnelStep, TrendPoint } from './types';

export const FUNNEL_COUNT_SUFFIX = '人';

export function funnelLabelFormatter(
  steps: FunnelStep[]
): (dataIndex: number) => string {
  return (dataIndex: number) => {
    const step = steps[dataIndex];
    if (!step) {
      return '';
    }
    if (step.conversionToNext === null) {
      return `${step.count}${FUNNEL_COUNT_SUFFIX}`;
    }
    return `${step.count}${FUNNEL_COUNT_SUFFIX} · ${step.conversionToNext}%`;
  };
}

interface BarLike {
  value: number;
  label: { show: boolean; position: string; formatter: string };
}

/** 漏斗条形图 option（横向条形，第一步在最上方；每步标签内嵌人数与转化率）。 */
export function buildFunnelOption(steps: FunnelStep[]) {
  const format = funnelLabelFormatter(steps);
  const seriesData: BarLike[] = steps.map((s, i) => ({
    value: s.count,
    label: {
      show: true,
      position: 'right',
      formatter: format(i),
    },
  }));
  return {
    // 空数据仍渲染坐标轴（空数据态可见坐标轴，不是空白画布）
    xAxis: { type: 'value', show: true, splitLine: { show: true } },
    yAxis: {
      type: 'category',
      data: steps.map((s) => s.label),
      inverse: true,
      show: true,
    },
    graphic: emptyHint(steps.length === 0),
    series: [
      {
        type: 'bar',
        data: seriesData,
        barMaxWidth: 28,
        itemStyle: { borderRadius: 4 },
        label: { show: true, position: 'right' },
      },
    ],
    grid: { left: 64, right: 96, top: 8, bottom: 24, containLabel: true },
  };
}

/** 日活与月活折线图 option；无数据时仍渲染坐标轴 + 画布内居中提示。 */
export function buildLineOption(points: TrendPoint[]) {
  const dates = points.map((p) => p.date);
  return {
    xAxis: { type: 'category', data: dates, show: true },
    yAxis: { type: 'value', show: true, splitLine: { show: true } },
    legend: { show: true, data: ['日活', '月活'] },
    tooltip: { trigger: 'axis' },
    grid: { left: 48, right: 24, top: 32, bottom: 28, containLabel: true },
    graphic: emptyHint(points.length === 0),
    series: [
      {
        name: '日活',
        type: 'line',
        data: points.map((p) => p.dau),
        showSymbol: false,
        smooth: true,
      },
      {
        name: '月活',
        type: 'line',
        data: points.map((p) => p.mau),
        showSymbol: false,
        smooth: true,
      },
    ],
  };
}

/** 空数据画布内提示（订单口径：图表区仍渲染坐标轴与画布内提示，不空白）。 */
export const EMPTY_CHART_HINT = '暂无数据';

function emptyHint(isEmpty: boolean) {
  return isEmpty
    ? [
        {
          type: 'text',
          left: 'center',
          top: 'middle',
          style: { text: EMPTY_CHART_HINT, fill: '#94a3b8', fontSize: 14 },
        },
      ]
    : [];
}
