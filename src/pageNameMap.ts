// 页面路径 → 中文页面名 映射表（随组件提供，订单原文：映射表随组件提供）。
// KnownPagePath 是映射表全部 key 的联合类型：消费方代码写错路径名会在
// 编译期报错（compile-time guard），而不是运行时静默失败。

export const PAGE_NAME_MAP = {
  '/home': '首页',
  '/resource-hall': '资源大厅',
  '/resource-detail': '资源详情',
  '/connection-request': '对接请求',
  '/events': '活动列表',
  '/event-detail': '活动详情',
  '/event-signup': '活动报名',
  '/event-checkin': '活动签到',
  '/membership': '会员权益',
  '/knowledge-base': '知识库',
  '/sop-workbench': 'SOP 工作台',
  '/biz-opportunity': '商机流转',
  '/profile': '个人中心',
  '/notifications': '消息通知',
} as const;

export type KnownPagePath = keyof typeof PAGE_NAME_MAP;

const DASH = '—';

/**
 * 纯查表 + fallback：映射表内的路径显示中文页面名；
 * 映射表外的路径原样显示（displayed as-is）；null/undefined 显示破折号。
 * 对任何输入都不抛错（AC-2）。
 */
export function displayName(path: string | null | undefined): string {
  if (path === null || path === undefined) {
    return DASH;
  }
  const key = path as KnownPagePath;
  return PAGE_NAME_MAP[key] ?? path;
}
