// 访问量前 10 页面的表格（订单原文：页面名称、PV、UV，单元格内嵌条形）。
// 页面名称列经 displayName() 显示中文页面名（映射表随组件提供；
// 映射表外的路径原样显示）。内嵌条形按列内最大值的百分比宽度渲染。

import { displayName } from '../pageNameMap';
import type { PageTraffic } from '../types';

export interface TopPagesTableProps {
  pages: PageTraffic[];
}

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
  return (
    <section className="panel-section" data-testid="top-pages-section">
      <h3>访问量前 10 页面</h3>
      <table data-testid="top-pages-table">
        <thead>
          <tr>
            <th>页面名称</th>
            <th>PV</th>
            <th>UV</th>
          </tr>
        </thead>
        <tbody>
          {top10.map((p) => (
            <tr key={p.path} data-testid="top-page-row">
              <td>{displayName(p.path)}</td>
              <td>
                <span className="cell-value">{p.pv}</span>
                <InlineBar value={p.pv} max={maxPv} testId="pv-bar" />
              </td>
              <td>
                <span className="cell-value">{p.uv}</span>
                <InlineBar value={p.uv} max={maxUv} testId="uv-bar" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {top10.length === 0 ? (
        <div className="empty-banner" data-testid="empty-banner">
          暂无数据
        </div>
      ) : null}
    </section>
  );
}
