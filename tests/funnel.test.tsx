// 漏斗条形图测试（AC-1：两组漏斗均标注人数与转化率；单步漏斗边界只渲染人数）。
// jsdom 无 canvas：echarts 经 mock 捕获 setOption 的 option 内容断言；
// 真实渲染由 Chromium 截图验证（见 VERIFICATION.md）。

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as echarts from 'echarts';

vi.mock('echarts', () => {
  const charts: unknown[] = [];
  return {
    init: vi.fn(() => {
      const chart = {
        setOption: vi.fn(),
        dispose: vi.fn(),
        resize: vi.fn(),
      };
      charts.push(chart);
      return chart;
    }),
    __getCharts: () => charts,
  };
});

import { FunnelBars } from '../src/components/FunnelBars';
import { funnelLabelFormatter, funnelStepRates, round1, buildFunnelOption } from '../src/chartOptions';
import type { FunnelStep } from '../src/types';

const RESOURCE_HALL: FunnelStep[] = [
  { label: '浏览', count: 1280 },
  { label: '对接请求', count: 216 },
];

const EVENTS: FunnelStep[] = [
  { label: '浏览', count: 1850 },
  { label: '报名', count: 342 },
  { label: '签到', count: 289 },
];

function lastOption(): any {
  const charts = (echarts as any).__getCharts() as { setOption: any }[];
  const chart = charts[charts.length - 1];
  return chart.setOption.mock.calls[0][0];
}

beforeEach(() => {
  (echarts as any).__getCharts().length = 0;
  cleanup();
});

describe('funnelLabelFormatter (unit)', () => {
  it('rounds to one decimal (half-up)', () => {
    expect(round1(16.875)).toBe(16.9);
    expect(round1(18.486)).toBe(18.5);
    expect(round1(84.5029)).toBe(84.5);
  });

  it('every step is labeled with headcount + conversion rate (rate vs previous step)', () => {
    const f = funnelLabelFormatter(EVENTS);
    // 首步为基线 100%；其后每步 = 本步人数 / 上一步人数 × 100
    expect(f(0)).toBe('1850人 · 100%');
    expect(f(1)).toBe('342人 · 18.5%');
    expect(f(2)).toBe('289人 · 84.5%');
    const g = funnelLabelFormatter(RESOURCE_HALL);
    expect(g(0)).toBe('1280人 · 100%');
    expect(g(1)).toBe('216人 · 16.9%');
  });

  it('funnelStepRates covers the last step too (no rate-less step)', () => {
    const rates = funnelStepRates(EVENTS);
    expect(rates).toHaveLength(3);
    for (const r of rates) {
      expect(typeof r).toBe('number');
      expect(Number.isNaN(r)).toBe(false);
    }
  });

  it('single-step funnel renders count + baseline 100%', () => {
    const single: FunnelStep[] = [{ label: '浏览', count: 500 }];
    const f = funnelLabelFormatter(single);
    expect(f(0)).toBe('500人 · 100%');
  });

  it('previous count = 0 yields rate 0 (no division by zero, no NaN)', () => {
    const steps: FunnelStep[] = [
      { label: '浏览', count: 0 },
      { label: '报名', count: 0 },
    ];
    expect(funnelStepRates(steps)).toEqual([100, 0]);
    expect(() => funnelLabelFormatter(steps)(1)).not.toThrow();
  });

  it('returns empty string for out-of-range index (never throws)', () => {
    const f = funnelLabelFormatter([]);
    expect(f(0)).toBe('');
    expect(() => funnelLabelFormatter([])(3)).not.toThrow();
  });
});

describe('FunnelBars component (both funnel groups labeled)', () => {
  it('资源大厅 funnel option carries count + conversion labels per step', () => {
    render(<FunnelBars title="资源大厅" steps={RESOURCE_HALL} />);
    const option = lastOption();
    expect(option.series[0].data[0].label.formatter).toBe('1280人 · 100%');
    expect(option.series[0].data[1].label.formatter).toBe('216人 · 16.9%');
    // 步骤名逐字为订单原文
    expect(option.yAxis.data).toEqual(['浏览', '对接请求']);
  });

  it('活动 funnel option carries count + conversion labels per step', () => {
    render(<FunnelBars title="活动" steps={EVENTS} />);
    const option = lastOption();
    expect(option.series[0].data[0].label.formatter).toBe('1850人 · 100%');
    expect(option.series[0].data[1].label.formatter).toBe('342人 · 18.5%');
    expect(option.series[0].data[2].label.formatter).toBe('289人 · 84.5%');
    expect(option.yAxis.data).toEqual(['浏览', '报名', '签到']);
  });

  it('renders the chart container for BOTH groups (AC-1 screenshot basis)', () => {
    const { getByRole } = render(
      <>
        <FunnelBars title="资源大厅" steps={RESOURCE_HALL} />
        <FunnelBars title="活动" steps={EVENTS} />
      </>
    );
    expect(getByRole('img', { name: '资源大厅漏斗条形图' })).toBeInTheDocument();
    expect(getByRole('img', { name: '活动漏斗条形图' })).toBeInTheDocument();
  });

  it('empty funnel keeps axes and shows the no-data banner (never blank)', () => {
    const { getByTestId } = render(<FunnelBars title="资源大厅" steps={[]} />);
    const option = lastOption();
    expect(option.xAxis.show).toBe(true);
    expect(option.yAxis.data).toEqual([]);
    // 画布内居中提示（in-chart stand-in token）
    expect(option.graphic[0].style.text).toBe('暂无数据');
    expect(getByTestId('empty-banner')).toHaveTextContent('暂无数据');
  });
});

describe('buildFunnelOption (pure)', () => {
  it('uses a horizontal bar chart with first step on top', () => {
    const option = buildFunnelOption(EVENTS) as any;
    expect(option.series[0].type).toBe('bar');
    expect(option.yAxis.inverse).toBe(true);
    expect(option.yAxis.data[0]).toBe('浏览');
  });
});
