// 日活与月活折线图（订单原文：日活与月活折线图）。

import { buildLineOption } from '../chartOptions';
import { EChart } from './EChart';

export interface ActivityLineChartProps {
  points: { date: string; dau: number; mau: number }[];
}

export function ActivityLineChart({ points }: ActivityLineChartProps) {
  return (
    <section className="panel-section" data-testid="line-section">
      <h3>日活与月活</h3>
      <EChart option={buildLineOption(points)} ariaLabel="日活与月活折线图" testId="line-chart" />
    </section>
  );
}
