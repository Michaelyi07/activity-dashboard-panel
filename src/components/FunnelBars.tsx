// 漏斗条形图（订单原文：两组漏斗条形图，每步标人数与转化率）。
// 组名与步骤名逐字使用订单原文：资源大厅（浏览 → 对接请求）、
// 活动（浏览 → 报名 → 签到）。
// 空数据态：图表容器与坐标轴仍然渲染（option 含空类目轴），叠加
// 「暂无数据」横幅与画布内提示，不出现空白画布。

import { Alert } from 'tdesign-react';
import { buildFunnelOption, EMPTY_CHART_HINT } from '../chartOptions';
import { EChart } from './EChart';
import type { FunnelStep } from '../types';

export interface FunnelBarsProps {
  title: string;
  steps: FunnelStep[];
}

export function FunnelBars({ title, steps }: FunnelBarsProps) {
  const empty = steps.length === 0 || steps.every((s) => s.count === 0);
  return (
    <section className="panel-section" data-testid={`funnel-${title}`}>
      <h3>{title}</h3>
      <EChart
        option={buildFunnelOption(steps)}
        ariaLabel={`${title}漏斗条形图`}
        testId={`funnel-chart-${title}`}
      />
      {empty ? (
        <Alert theme="info" message={EMPTY_CHART_HINT} data-testid="empty-banner" />
      ) : null}
    </section>
  );
}
