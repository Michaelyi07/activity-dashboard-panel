// 访问量前 10 页面的表格（订单原文：页面名称、PV、UV，单元格内嵌条形）。
// 页面名称列经 displayName() 显示中文页面名（映射表随组件提供；
// 映射表外的路径原样显示）。内嵌条形按列内最大值的百分比宽度渲染。
// UI 按工作台统一技术约定使用 TDesign Table 渲染（tdesign-react）；
// 行级 data-testid 经 rowAttributes 透传，单元格内嵌条形经 column.cell 自定义渲染。

import { Alert, Table } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { displayName } from '../pageNameMap';
import type { PageTraffic } from '../types';

export interface TopPagesTableProps {
  pages: PageTraffic[];
}

type TableRow = PageTraffic & { __key: number };

function InlineBar({ value, max, testId }: { value: number; max: number; testId: string }) {
  const width = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="inline-bar" aria-hidden="true">
      <div className="inline-bar__fill" style={{ width: `${width}%` }} data-testid={testId} />
    </div>
  );
}

export function TopPagesTable({ pages }: TopPagesTableProps) {
  // 「前 10」为代码级机制：按 PV 降序取前 10 行（不依赖数据源已排序/已截断）
  const top10 = [...pages].sort((a, b) => b.pv - a.pv).slice(0, 10);
  const maxPv = Math.max(0, ...top10.map((p) => p.pv));
  const maxUv = Math.max(0, ...top10.map((p) => p.uv));
  const rows: TableRow[] = top10.map((p, i) => ({ ...p, __key: i }));
  const columns: PrimaryTableCol<TableRow>[] = [
    {
      colKey: 'path',
      title: '页面名称',
      cell: ({ row }) => displayName(row.path),
    },
    {
      colKey: 'pv',
      title: 'PV',
      cell: ({ row }) => (
        <>
          <span className="cell-value">{row.pv}</span>
          <InlineBar value={row.pv} max={maxPv} testId="pv-bar" />
        </>
      ),
    },
    {
      colKey: 'uv',
      title: 'UV',
      cell: ({ row }) => (
        <>
          <span className="cell-value">{row.uv}</span>
          <InlineBar value={row.uv} max={maxUv} testId="uv-bar" />
        </>
      ),
    },
  ];
  return (
    <section className="panel-section" data-testid="top-pages-section">
      <h3>访问量前 10 页面</h3>
      <Table<TableRow>
        data={rows}
        columns={columns}
        rowKey="__key"
        size="small"
        rowAttributes={{ 'data-testid': 'top-page-row' }}
      />
      {top10.length === 0 ? (
        <Alert theme="info" message="暂无数据" data-testid="empty-banner" />
      ) : null}
    </section>
  );
}
