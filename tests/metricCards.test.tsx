// 指标卡测试（订单原文：认证覆盖率、月活跃会员企业占比，带环比）。

import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { screen } from '@testing-library/dom';
import { MetricCard, momGrowthPercent } from '../src/components/MetricCard';

describe('momGrowthPercent (pure)', () => {
  it('computes month-over-month growth, one decimal', () => {
    expect(momGrowthPercent({ current: 86.5, previous: 82.1 })).toBe(5.4);
    expect(momGrowthPercent({ current: 71.0, previous: 74.6 })).toBe(-4.8);
    expect(momGrowthPercent({ current: 50, previous: 50 })).toBe(0);
  });

  it('previous = 0 returns null (no division by zero, no NaN)', () => {
    expect(momGrowthPercent({ current: 30, previous: 0 })).toBeNull();
  });
});

describe('MetricCard', () => {
  afterEach(cleanup);

  it('认证覆盖率 card: value + up arrow + 环比 percent', () => {
    render(<MetricCard label="认证覆盖率" data={{ current: 86.5, previous: 82.1 }} />);
    expect(screen.getByTestId('metric-card')).toHaveAttribute('data-label', '认证覆盖率');
    expect(screen.getByText('86.5%')).toBeInTheDocument();
    expect(screen.getByTestId('metric-mom')).toHaveTextContent('环比 ↑ 5.4%');
  });

  it('月活跃会员企业占比 card: down arrow for negative MoM', () => {
    render(<MetricCard label="月活跃会员企业占比" data={{ current: 71.0, previous: 74.6 }} />);
    expect(screen.getByText('71%')).toBeInTheDocument();
    expect(screen.getByTestId('metric-mom')).toHaveTextContent('环比 ↓ 4.8%');
    expect(screen.getByTestId('metric-mom')).toHaveClass('mom-down');
  });

  it('previous = 0 renders 环比 — (edge: first period)', () => {
    render(<MetricCard label="认证覆盖率" data={{ current: 30, previous: 0 }} />);
    expect(screen.getByTestId('metric-mom')).toHaveTextContent('环比 —');
  });
});
