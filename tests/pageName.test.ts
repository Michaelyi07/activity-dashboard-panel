// 页面名映射表单测（AC-2：映射表之外的页面路径原样显示不报错）。
// 覆盖：mapped → 中文页面名；unmapped → 原样；null/undefined → 破折号；
// 全部用例不抛错。

import { describe, it, expect } from 'vitest';
import { PAGE_NAME_MAP, displayName } from '../src/pageNameMap';

describe('PAGE_NAME_MAP / displayName', () => {
  it('mapped path renders the Chinese page name', () => {
    expect(displayName('/home')).toBe('首页');
    expect(displayName('/resource-hall')).toBe('资源大厅');
    expect(displayName('/events')).toBe('活动列表');
    expect(displayName('/event-signup')).toBe('活动报名');
    expect(displayName('/event-checkin')).toBe('活动签到');
  });

  it('unmapped path renders the raw path string unchanged (as-is)', () => {
    expect(displayName('/q4-roadshow-landing')).toBe('/q4-roadshow-landing');
    expect(displayName('/some/future/path')).toBe('/some/future/path');
    expect(displayName('')).toBe('');
  });

  it('null path renders an em-dash (not "undefined")', () => {
    expect(displayName(null)).toBe('—');
  });

  it('undefined path renders an em-dash (not "undefined")', () => {
    expect(displayName(undefined)).toBe('—');
  });

  it('never throws on any input', () => {
    const inputs: (string | null | undefined)[] = [
      '',
      '/',
      'no-slash',
      '/中文路径',
      ' '.repeat(10),
      '\n\t',
      null,
      undefined,
    ];
    for (const input of inputs) {
      expect(() => displayName(input)).not.toThrow();
    }
  });

  it('mapping table ships the ticket-scope pages verbatim', () => {
    // 订单范围句点名的页面（资源大厅 / 活动）在映射表内有中文页面名
    expect(PAGE_NAME_MAP['/resource-hall']).toBe('资源大厅');
    expect(PAGE_NAME_MAP['/events']).toBe('活动列表');
    expect(PAGE_NAME_MAP['/event-detail']).toBe('活动详情');
    expect(Object.keys(PAGE_NAME_MAP).length).toBeGreaterThanOrEqual(10);
  });
});
