// 指标卡：当前值 + 环比（month-over-month）。
// 环比 = (current - previous) / previous × 100%，四舍五入一位小数；
// previous 为 0 时无法计算环比，显示「—」（不抛错、不显示 NaN）。
// UI 按工作台统一技术约定使用 TDesign（tdesign-react）：Card 作卡片容器、
// Tag 作环比徽标（上涨 success / 下降 danger / 不可计算 default）。

import { Card, Tag } from 'tdesign-react';
import type { MoM } from '../types';

export interface MetricCardProps {
  label: string;
  data: MoM;
}

export function momGrowthPercent(data: MoM): number | null {
  if (data.previous === 0) {
    return null;
  }
  return Math.round(((data.current - data.previous) / data.previous) * 1000) / 10;
}

export function formatPercent(value: number): string {
  return `${value}%`;
}

export function MetricCard({ label, data }: MetricCardProps) {
  const mom = momGrowthPercent(data);
  const up = mom !== null && mom > 0;
  const down = mom !== null && mom < 0;
  const arrow = up ? '↑' : down ? '↓' : '';
  const momText =
    mom === null ? '环比 —' : `环比 ${arrow} ${Math.abs(mom)}%`;
  const momTheme = up ? 'success' : down ? 'danger' : 'default';
  return (
    <Card bordered className="metric-card" bodyClassName="metric-card__body">
      <div data-testid="metric-card" data-label={label}>
        <div className="metric-card__label">{label}</div>
        <div className="metric-card__value">{formatPercent(data.current)}</div>
        <div className="metric-card__mom-row">
          <span
            className={
              'metric-card__mom' + (up ? ' mom-up' : down ? ' mom-down' : '')
            }
            data-testid="metric-mom"
          >
            <Tag theme={momTheme} variant="light-outline">
              {momText}
            </Tag>
          </span>
        </div>
        <div className="metric-card__previous">上期 {formatPercent(data.previous)}</div>
      </div>
    </Card>
  );
}
