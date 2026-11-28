// mock 数据契约测试：mock 形状与聚合契约一致，步骤名逐字为订单原文。

import { describe, it, expect } from 'vitest';
import { MOCK_AGGREGATION, EMPTY_AGGREGATION, fetchPanelAggregation } from '../src/mocks/mockAggregation';

describe('mock aggregation (interface stub)', () => {
  it('funnel step names are verbatim from the ticket scope', () => {
    expect(MOCK_AGGREGATION.funnels.resourceHall.map((s) => s.label)).toEqual([
      '浏览',
      '对接请求',
    ]);
    expect(MOCK_AGGREGATION.funnels.events.map((s) => s.label)).toEqual([
      '浏览',
      '报名',
      '签到',
    ]);
  });

  it('final steps carry conversionToNext = null (no next step)', () => {
    expect(MOCK_AGGREGATION.funnels.resourceHall.at(-1)?.conversionToNext).toBeNull();
    expect(MOCK_AGGREGATION.funnels.events.at(-1)?.conversionToNext).toBeNull();
  });

  it('topPages has exactly 10 entries with pv/uv numbers', () => {
    expect(MOCK_AGGREGATION.topPages).toHaveLength(10);
    for (const p of MOCK_AGGREGATION.topPages) {
      expect(p.pv).toBeGreaterThan(0);
      expect(p.uv).toBeGreaterThan(0);
      expect(p.pv).toBeGreaterThanOrEqual(p.uv);
    }
  });

  it('activity trend carries dau/mau for every date', () => {
    expect(MOCK_AGGREGATION.activityTrend.length).toBeGreaterThan(0);
    for (const t of MOCK_AGGREGATION.activityTrend) {
      expect(t.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(t.dau).toBeGreaterThan(0);
      expect(t.mau).toBeGreaterThan(0);
    }
  });

  it('fetchPanelAggregation resolves to the mock payload (stub swap point)', async () => {
    const agg = await fetchPanelAggregation();
    expect(agg).toEqual(MOCK_AGGREGATION);
  });

  it('EMPTY_AGGREGATION satisfies the panel empty-state contract', () => {
    expect(EMPTY_AGGREGATION.activityTrend).toEqual([]);
    expect(EMPTY_AGGREGATION.topPages).toEqual([]);
    expect(EMPTY_AGGREGATION.metrics.certificationCoverage.current).toBe(0);
  });
});
