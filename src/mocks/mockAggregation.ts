// 接口桩（订单依赖 S2-WB，可先用接口桩或 mock）：本文件提供虚构聚合数据，
// 是面板当前唯一的数据源。对接真实聚合端点时只需替换 fetchPanelAggregation
// 的实现（README「集成点」节有对接说明），契约类型见 src/types.ts。
// 所有数据均为虚构测试数据；不含任何真实个人或企业信息；不含客户名称。

import type { PanelAggregation } from '../types';

function mom(value: number, previous: number) {
  return { current: value, previous };
}

export const EMPTY_AGGREGATION: PanelAggregation = {
  metrics: {
    certificationCoverage: mom(0, 0),
    monthlyActiveCompanyRatio: mom(0, 0),
  },
  activityTrend: [],
  funnels: {
    resourceHall: [],
    events: [],
  },
  topPages: [],
};

export const MOCK_AGGREGATION: PanelAggregation = {
  metrics: {
    certificationCoverage: mom(86.5, 82.1),
    monthlyActiveCompanyRatio: mom(71.0, 74.6),
  },
  activityTrend: [
    { date: '2026-11-01', dau: 312, mau: 2416 },
    { date: '2026-11-02', dau: 286, mau: 2431 },
    { date: '2026-11-03', dau: 341, mau: 2448 },
    { date: '2026-11-04', dau: 359, mau: 2450 },
    { date: '2026-11-05', dau: 328, mau: 2467 },
    { date: '2026-11-06', dau: 297, mau: 2472 },
    { date: '2026-11-07', dau: 335, mau: 2488 },
    { date: '2026-11-08', dau: 362, mau: 2501 },
    { date: '2026-11-09', dau: 388, mau: 2516 },
    { date: '2026-11-10', dau: 374, mau: 2530 },
    { date: '2026-11-11', dau: 401, mau: 2549 },
    { date: '2026-11-12', dau: 426, mau: 2570 },
    { date: '2026-11-13', dau: 415, mau: 2583 },
    { date: '2026-11-14', dau: 392, mau: 2596 },
    { date: '2026-11-15', dau: 430, mau: 2612 },
    { date: '2026-11-16', dau: 455, mau: 2631 },
    { date: '2026-11-17', dau: 470, mau: 2648 },
    { date: '2026-11-18', dau: 461, mau: 2660 },
    { date: '2026-11-19', dau: 489, mau: 2677 },
    { date: '2026-11-20', dau: 512, mau: 2694 },
    { date: '2026-11-21', dau: 498, mau: 2705 },
    { date: '2026-11-22', dau: 476, mau: 2719 },
    { date: '2026-11-23', dau: 503, mau: 2734 },
    { date: '2026-11-24', dau: 527, mau: 2752 },
    { date: '2026-11-25', dau: 541, mau: 2770 },
    { date: '2026-11-26', dau: 556, mau: 2788 },
    { date: '2026-11-27', dau: 578, mau: 2806 },
    { date: '2026-11-28', dau: 601, mau: 2824 },
  ],
  funnels: {
    // 资源大厅（浏览 → 对接请求）
    resourceHall: [
      { label: '浏览', count: 1280, conversionToNext: 16.9 },
      { label: '对接请求', count: 216, conversionToNext: null },
    ],
    // 活动（浏览 → 报名 → 签到）
    events: [
      { label: '浏览', count: 1850, conversionToNext: 18.5 },
      { label: '报名', count: 342, conversionToNext: 84.5 },
      { label: '签到', count: 289, conversionToNext: null },
    ],
  },
  topPages: [
    { path: '/home', pv: 4821, uv: 1562 },
    { path: '/resource-hall', pv: 3954, uv: 1287 },
    { path: '/events', pv: 3106, uv: 1140 },
    { path: '/event-detail', pv: 2764, uv: 1023 },
    { path: '/knowledge-base', pv: 2298, uv: 902 },
    { path: '/membership', pv: 1855, uv: 748 },
    { path: '/biz-opportunity', pv: 1520, uv: 631 },
    { path: '/event-signup', pv: 1287, uv: 559 },
    { path: '/q4-roadshow-landing', pv: 1141, uv: 487 },
    { path: '/sop-workbench', pv: 986, uv: 412 },
  ],
};

/** 面板数据获取函数（接口桩）。真实端点接入时仅替换本函数实现。 */
export async function fetchPanelAggregation(): Promise<PanelAggregation> {
  // 模拟网络往返，保证 loading 态真实可达。
  await new Promise((resolve) => setTimeout(resolve, 300));
  return MOCK_AGGREGATION;
}
