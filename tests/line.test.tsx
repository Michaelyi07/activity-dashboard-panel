// 日活与月活折线图测试：双 series、日期轴、空数据仍有坐标轴。

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as echarts from 'echarts';

vi.mock('echarts', () => {
  const charts: unknown[] = [];
  return {
    init: vi.fn(() => {
      const chart = { setOption: vi.fn(), dispose: vi.fn(), resize: vi.fn() };
      charts.push(chart);
      return chart;
    }),
    __getCharts: () => charts,
  };
});

import { ActivityLineChart } from '../src/components/ActivityLineChart';
import { buildLineOption } from '../src/chartOptions';

const POINTS = [
  { date: '2026-11-01', dau: 312, mau: 2416 },
  { date: '2026-11-02', dau: 286, mau: 2431 },
  { date: '2026-11-03', dau: 341, mau: 2448 },
];

beforeEach(() => {
  (echarts as any).__getCharts().length = 0;
  cleanup();
});

function lastOption(): any {
  const charts = (echarts as any).__getCharts() as { setOption: any }[];
  return charts[charts.length - 1].setOption.mock.calls[0][0];
}

describe('ActivityLineChart', () => {
  it('carries two series: 日活 and 月活 (verbatim order terms)', () => {
    render(<ActivityLineChart points={POINTS} />);
    const option = lastOption();
    expect(option.series.map((s: any) => s.name)).toEqual(['日活', '月活']);
    expect(option.series[0].data).toEqual([312, 286, 341]);
    expect(option.series[1].data).toEqual([2416, 2431, 2448]);
    expect(option.xAxis.data).toEqual(['2026-11-01', '2026-11-02', '2026-11-03']);
  });

  it('renders the chart container with an accessible label', () => {
    const { getByRole } = render(<ActivityLineChart points={POINTS} />);
    expect(getByRole('img', { name: '日活与月活折线图' })).toBeInTheDocument();
  });

  it('empty trend still renders axes (never a blank canvas)', () => {
    render(<ActivityLineChart points={[]} />);
    const option = lastOption();
    expect(option.xAxis.show !== false).toBe(true);
    expect(option.yAxis.show !== false).toBe(true);
    expect(option.series[0].data).toEqual([]);
    expect(option.series[1].data).toEqual([]);
    // 画布内居中提示（in-chart stand-in token）
    expect(option.graphic[0].style.text).toBe('暂无数据');
  });
});

describe('buildLineOption (pure)', () => {
  it('exposes both axes and legend with the two metric names', () => {
    const option = buildLineOption(POINTS) as any;
    expect(option.legend.data).toEqual(['日活', '月活']);
    expect(option.xAxis.type).toBe('category');
    expect(option.yAxis.type).toBe('value');
  });
});
