// Aggregation contract of the dashboard aggregation ticket (S3-DASH-013).
// The panel consumes this shape only; the real endpoint is out of scope for
// this ticket and is replaced by mocks (see src/mocks/mockAggregation.ts).

export interface MoM {
  /** Current period value, in percent (0-100). */
  current: number;
  /** Previous period value, in percent (0-100). */
  previous: number;
}

export interface Metric {
  label: string;
  /** Current value in percent. */
  value: number;
  /** Month-over-month growth in percent (value vs previous), may be negative. */
  momPercent: number | null;
  /** Raw previous-period value in percent. */
  previousValue: number;
}

export interface TrendPoint {
  /** Date, format YYYY-MM-DD. */
  date: string;
  /** Daily active members. */
  dau: number;
  /** Monthly active members (rolling window at that date). */
  mau: number;
}

export interface FunnelStep {
  /** Step name in Chinese, verbatim from the ticket scope. */
  label: string;
  /** Headcount that reached this step. */
  count: number;
  /**
   * Conversion rate to the NEXT step, in percent (0-100), one decimal.
   * null for the last step of the funnel (no next step exists).
   */
  conversionToNext: number | null;
}

export interface PageTraffic {
  /** Raw page path, e.g. /resource-hall. May be unmapped. */
  path: string;
  pv: number;
  uv: number;
}

export interface PanelAggregation {
  metrics: {
    /** 认证覆盖率 */
    certificationCoverage: MoM;
    /** 月活跃会员企业占比 */
    monthlyActiveCompanyRatio: MoM;
  };
  activityTrend: TrendPoint[];
  funnels: {
    /** 资源大厅（浏览 → 对接请求） */
    resourceHall: FunnelStep[];
    /** 活动（浏览 → 报名 → 签到） */
    events: FunnelStep[];
  };
  /** 访问量前 10 页面（页面名称、PV、UV） */
  topPages: PageTraffic[];
}

export type PanelStatus = 'loading' | 'ready' | 'empty' | 'error';
