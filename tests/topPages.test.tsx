// 访问量前 10 页面表格测试（页面名称、PV、UV，单元格内嵌条形）。

import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { screen, within } from '@testing-library/dom';
import { TopPagesTable } from '../src/components/TopPagesTable';
import type { PageTraffic } from '../src/types';

const PAGES: PageTraffic[] = [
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
];

afterEach(cleanup);

describe('TopPagesTable', () => {
  it('renders 10 rows with header 页面名称 / PV / UV (verbatim order terms)', () => {
    render(<TopPagesTable pages={PAGES} />);
    expect(screen.getByText('页面名称')).toBeInTheDocument();
    expect(screen.getByText('PV')).toBeInTheDocument();
    expect(screen.getByText('UV')).toBeInTheDocument();
    expect(screen.getAllByTestId('top-page-row')).toHaveLength(10);
  });

  it('mapped paths render the Chinese page name', () => {
    render(<TopPagesTable pages={[PAGES[0], PAGES[1]]} />);
    expect(screen.getByText('首页')).toBeInTheDocument();
    expect(screen.getByText('资源大厅')).toBeInTheDocument();
  });

  it('unmapped paths render the raw path as-is (AC-2 in UI layer)', () => {
    render(<TopPagesTable pages={[PAGES[8]]} />);
    expect(screen.getByText('/q4-roadshow-landing')).toBeInTheDocument();
  });

  it('inline bars scale against the column maximum (PV and UV)', () => {
    render(<TopPagesTable pages={PAGES} />);
    const pvBars = screen.getAllByTestId('pv-bar');
    const uvBars = screen.getAllByTestId('uv-bar');
    // 第一行是列最大值 → 100%
    expect(pvBars[0]).toHaveStyle({ width: '100%' });
    expect(uvBars[0]).toHaveStyle({ width: '100%' });
    // 第二行 PV 3954/4821 = 82%
    expect(pvBars[1]).toHaveStyle({ width: '82%' });
    // UV 1287/1562 = 82%
    expect(uvBars[1]).toHaveStyle({ width: '82%' });
  });

  it('keeps table structure and shows the no-data banner when empty', () => {
    render(<TopPagesTable pages={[]} />);
    expect(screen.getByText('页面名称')).toBeInTheDocument();
    expect(screen.getByTestId('empty-banner')).toHaveTextContent('暂无数据');
    expect(screen.queryByTestId('top-page-row')).not.toBeInTheDocument();
  });

  it('enforces the top-10 mechanism in code: sorts by PV desc and caps at 10 rows', () => {
    // 15 条乱序数据 → 仍只渲染 10 行，且 PV 最高者在首行
    const pages: PageTraffic[] = Array.from({ length: 15 }, (_, i) => ({
      path: `/p${i}`,
      pv: (i + 1) * 100,
      uv: (i + 1) * 50,
    }));
    // 打乱顺序：最低 PV 放最前
    const shuffled = [pages[14], ...pages.slice(0, 14)];
    render(<TopPagesTable pages={shuffled} />);
    const rows = screen.getAllByTestId('top-page-row');
    expect(rows).toHaveLength(10);
    // 首行 = PV 最高（1500）
    expect(rows[0]).toHaveTextContent('1500');
    // 第 11 名（/p4, pv 500）不在表内
    expect(screen.queryByText('/p4')).not.toBeInTheDocument();
  });

  it('each row shows raw PV/UV numbers next to the bars', () => {
    render(<TopPagesTable pages={[PAGES[0]]} />);
    const row = screen.getAllByTestId('top-page-row')[0];
    expect(within(row).getByText('4821')).toBeInTheDocument();
    expect(within(row).getByText('1562')).toBeInTheDocument();
  });
});
