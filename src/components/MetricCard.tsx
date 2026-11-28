// 指标卡：当前值 + 环比（month-over-month）。
// 环比 = (current - previous) / previous × 100%，四舍五入一位小数；
// previous 为 0 时无法计算环比，显示「—」（不抛错、不显示 NaN）。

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
  return (
    <div className="metric-card" data-testid="metric-card" data-label={label}>
      <div className="metric-card__label">{label}</div>
      <div className="metric-card__value">{formatPercent(data.current)}</div>
      <div
        className={
          'metric-card__mom' + (up ? ' mom-up' : down ? ' mom-down' : '')
        }
        data-testid="metric-mom"
      >
        {momText}
      </div>
      <div className="metric-card__previous">上期 {formatPercent(data.previous)}</div>
    </div>
  );
}
