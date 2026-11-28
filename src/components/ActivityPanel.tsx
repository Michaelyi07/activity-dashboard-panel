// 活跃面板主组件（管理驾驶舱 · 小程序活跃面板）。
// 状态机：loading → ready | empty | error。
// - loading：骨架提示（数据加载中…），各分区仍渲染结构
// - empty：聚合响应无数据时，各图表容器与坐标轴仍渲染，叠加「暂无数据」
// - error：错误横幅 + 重试按钮
// 空态判定（isEmptyAggregation）：趋势无点、两组漏斗计数全 0、
// TOP10 表为空、两指标卡值全 0 —— 同时成立才算 empty。

import { useCallback, useEffect, useState } from 'react';
import type { PanelAggregation, PanelStatus } from '../types';
import { MetricCard } from './MetricCard';
import { ActivityLineChart } from './ActivityLineChart';
import { FunnelBars } from './FunnelBars';
import { TopPagesTable } from './TopPagesTable';
import { EMPTY_CHART_HINT } from '../chartOptions';

export interface ActivityPanelProps {
  /** 数据获取函数（接口桩）。真实端点接入时替换实现即可。 */
  fetchAggregation: () => Promise<PanelAggregation>;
}

export function isEmptyAggregation(data: PanelAggregation): boolean {
  const metricsZero =
    data.metrics.certificationCoverage.current === 0 &&
    data.metrics.monthlyActiveCompanyRatio.current === 0;
  const funnelsZero =
    data.funnels.resourceHall.every((s) => s.count === 0) &&
    data.funnels.events.every((s) => s.count === 0);
  return (
    data.activityTrend.length === 0 &&
    data.topPages.length === 0 &&
    metricsZero &&
    funnelsZero
  );
}

export function ActivityPanel({ fetchAggregation }: ActivityPanelProps) {
  const [status, setStatus] = useState<PanelStatus>('loading');
  const [data, setData] = useState<PanelAggregation | null>(null);

  const load = useCallback(() => {
    setStatus('loading');
    fetchAggregation()
      .then((agg) => {
        setData(agg);
        setStatus(isEmptyAggregation(agg) ? 'empty' : 'ready');
      })
      .catch(() => {
        setData(null);
        setStatus('error');
      });
  }, [fetchAggregation]);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'loading') {
    return (
      <div className="panel" data-testid="activity-panel" data-status="loading">
        <h2>小程序活跃面板</h2>
        <div className="empty-banner" data-testid="loading-banner">
          数据加载中…
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="panel" data-testid="activity-panel" data-status="error">
        <h2>小程序活跃面板</h2>
        <div className="error-banner" data-testid="error-banner">
          数据加载失败，请稍后重试
        </div>
        <button type="button" onClick={load} data-testid="retry-button">
          重试
        </button>
      </div>
    );
  }

  const agg = data as PanelAggregation;
  const empty = status === 'empty';
  return (
    <div className="panel" data-testid="activity-panel" data-status={status}>
      <h2>小程序活跃面板</h2>
      {empty ? (
        <div className="empty-banner" data-testid="empty-banner">
          {EMPTY_CHART_HINT}
        </div>
      ) : null}
      <div className="metric-cards" data-testid="metric-cards">
        <MetricCard label="认证覆盖率" data={agg.metrics.certificationCoverage} />
        <MetricCard
          label="月活跃会员企业占比"
          data={agg.metrics.monthlyActiveCompanyRatio}
        />
      </div>
      <ActivityLineChart points={agg.activityTrend} />
      <div className="funnel-groups" data-testid="funnel-groups">
        <FunnelBars title="资源大厅" steps={agg.funnels.resourceHall} />
        <FunnelBars title="活动" steps={agg.funnels.events} />
      </div>
      <TopPagesTable pages={agg.topPages} />
    </div>
  );
}
