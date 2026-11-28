// 面板状态机测试：loading / ready / empty / error 四态。
// 空数据态：图表容器仍渲染（容器+坐标轴），叠加「暂无数据」横幅，不出现空白画布。

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { screen, fireEvent, waitFor } from '@testing-library/dom';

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

import { ActivityPanel, isEmptyAggregation } from '../src/components/ActivityPanel';
import { MOCK_AGGREGATION, EMPTY_AGGREGATION } from '../src/mocks/mockAggregation';
import type { PanelAggregation } from '../src/types';

afterEach(cleanup);

describe('isEmptyAggregation (pure)', () => {
  it('all sections empty → true', () => {
    expect(isEmptyAggregation(EMPTY_AGGREGATION)).toBe(true);
  });

  it('populated aggregation → false', () => {
    expect(isEmptyAggregation(MOCK_AGGREGATION)).toBe(false);
  });

  it('partial data (only trend) → not empty', () => {
    const partial: PanelAggregation = {
      ...EMPTY_AGGREGATION,
      activityTrend: [{ date: '2026-11-01', dau: 10, mau: 100 }],
    };
    expect(isEmptyAggregation(partial)).toBe(false);
  });
});

describe('ActivityPanel state machine', () => {
  it('loading: pending fetcher renders the loading banner', async () => {
    render(
      <ActivityPanel fetchAggregation={() => new Promise<PanelAggregation>(() => {})} />
    );
    expect(screen.getByTestId('loading-banner')).toHaveTextContent('数据加载中…');
  });

  it('ready: populated data renders cards, line, BOTH funnels and the table', async () => {
    render(<ActivityPanel fetchAggregation={() => Promise.resolve(MOCK_AGGREGATION)} />);
    await waitFor(() =>
      expect(screen.getByTestId('activity-panel')).toHaveAttribute('data-status', 'ready')
    );
    // 两个指标卡（订单原文标签）
    expect(screen.getByText('认证覆盖率')).toBeInTheDocument();
    expect(screen.getByText('月活跃会员企业占比')).toBeInTheDocument();
    // 折线图 + 两组漏斗 + 表格容器全部在 DOM
    expect(screen.getByRole('img', { name: '日活与月活折线图' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '资源大厅漏斗条形图' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '活动漏斗条形图' })).toBeInTheDocument();
    expect(screen.getAllByTestId('top-page-row')).toHaveLength(10);
  });

  it('empty: chart containers still render with the no-data stand-in (never blank)', async () => {
    render(<ActivityPanel fetchAggregation={() => Promise.resolve(EMPTY_AGGREGATION)} />);
    await waitFor(() =>
      expect(screen.getByTestId('activity-panel')).toHaveAttribute('data-status', 'empty')
    );
    // 图表容器（含坐标轴 option）仍渲染
    expect(screen.getByRole('img', { name: '日活与月活折线图' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '资源大厅漏斗条形图' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '活动漏斗条形图' })).toBeInTheDocument();
    // 空态横幅可见
    expect(screen.getAllByTestId('empty-banner').length).toBeGreaterThan(0);
    expect(screen.getAllByText('暂无数据').length).toBeGreaterThan(0);
    // 表格结构仍在
    expect(screen.getByText('页面名称')).toBeInTheDocument();
  });

  it('error: rejected fetcher renders the error banner; retry recovers to ready', async () => {
    const fetcher = vi
      .fn<() => Promise<PanelAggregation>>()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(MOCK_AGGREGATION);
    render(<ActivityPanel fetchAggregation={fetcher} />);
    await waitFor(() =>
      expect(screen.getByTestId('activity-panel')).toHaveAttribute('data-status', 'error')
    );
    expect(screen.getByTestId('error-banner')).toHaveTextContent('数据加载失败');
    fireEvent.click(screen.getByTestId('retry-button'));
    await waitFor(() =>
      expect(screen.getByTestId('activity-panel')).toHaveAttribute('data-status', 'ready')
    );
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
