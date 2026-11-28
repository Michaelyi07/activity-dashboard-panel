// 图表 option 构造器（纯函数，与渲染解耦，便于单元测试断言 option 内容）。
// 两组漏斗的每步标签由 funnelLabelFormatter 产出：`<人数>人 · <转化率>%`。
// 转化率口径：每步相对上一步的转化（首步为基线 100%），一步一位小数——
// 因此 EVERY step（含末步）都同时带人数与转化率，无缺率步骤。

import type { FunnelStep, TrendPoint } from './types';

export const FUNNEL_COUNT_SUFFIX = '人';

/** 一步一位小数的舍入。所有输入均为非负百分比，无负数边界情形。 */
export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 每步转化率（%）：首步 100（基线），其后 = 本步人数 / 上一步人数 × 100。
 * 上一步人数为 0 时记 0（无人可流转，避免除零与 NaN）。
 * 所有输入为非负人数，比值非负，一位小数无负数舍入边界。 */
export function funnelStepRates(steps: { count: number }[]): number[] {
  return steps.map((step, i) => {
    if (i === 0) {
      return 100;
    }
    const prev = steps[i - 1].count;
    return prev > 0 ? round1((step.count / prev) * 100) : 0;
  });
}

export function funnelLabelFormatter(
  steps: FunnelStep[]
): (dataIndex: number) => string {
  const rates = funnelStepRates(steps);
  return (dataIndex: number) => {
    const step = steps[dataIndex];
    if (!step) {
      return '';
    }
    return `${step.count}${FUNNEL_COUNT_SUFFIX} · ${rates[dataIndex]}%`;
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
