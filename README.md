# Mini-program activity panel: charts and page ranking

React 18 + TypeScript (strict) + ECharts panel for the management dashboard:
two metric cards (认证覆盖率 / 月活跃会员企业占比, each with month-over-month change),
a daily + monthly activity line chart, two labeled funnel bar groups
(资源大厅: 浏览 → 对接请求; 活动: 浏览 → 报名 → 签到; every step labeled with
headcount and conversion rate), and a top-10 pages table (页面名称 / PV / UV with
inline bars in cells). Page paths render as Chinese page names via a mapping
table shipped with the component (`src/pageNameMap.ts`, `PAGE_NAME_MAP` export).
All data is fictional test data; no real personal or enterprise information;
no client name anywhere.

## What is inside

| Path | Content |
|---|---|
| `src/types.ts` | Aggregation contract types (mirrors the dashboard aggregation ticket's output shape) |
| `src/pageNameMap.ts` | `PAGE_NAME_MAP` export + `displayName()` pure lookup with as-is fallback |
| `src/chartOptions.ts` | Pure ECharts option builders: funnel labels (`1280人 · 16.9%`), line chart, empty-state in-chart hint |
| `src/components/ActivityPanel.tsx` | Panel shell + loading / ready / empty / error state machine |
| `src/components/MetricCard.tsx` | Metric card with MoM growth (previous = 0 renders `环比 —`, never NaN) |
| `src/components/ActivityLineChart.tsx` | 日活与月活 line chart |
| `src/components/FunnelBars.tsx` | One funnel bar group (title + labeled bars + empty banner) |
| `src/components/TopPagesTable.tsx` | Top-10 table with inline PV/UV bars scaled to column max |
| `src/components/EChart.tsx` | ECharts init/setOption/dispose wrapper with canvas-less fallback |
| `src/mocks/mockAggregation.ts` | Fictional mock payload + `fetchPanelAggregation` stub + `EMPTY_AGGREGATION` |
| `src/demo.tsx`, `index.html`, `src/demo.css` | Demo page used for the screenshots (`?mode=empty` renders the empty state) |
| `tests/` | Vitest + Testing Library unit/component tests (7 files, 43 tests) |
| `screenshots/panel_populated.png` | Populated dashboard screenshot (funnel labels visible) |
| `screenshots/panel_empty.png` | Empty-data screenshot (axes kept + 暂无数据 hints) |

## Run and test

```bash
npm install
npx tsc --noEmit     # strict type check, 0 errors expected
npx vitest run       # unit + component tests (jsdom)
npm run dev          # local dev server
npm run build        # production build to dist/
npx vite preview     # serve the build, then open the printed local URL
```

Demo routes: `/` renders the populated panel, `/?mode=empty` renders the empty
state (same route the screenshots were taken from).

## Integration points (per ticket dependency notes)

| Dependency | Stub shape | Swap point |
|---|---|---|
| Workbench frontend framework (interface pile) | `ActivityPanel` is a self-contained section component taking one prop | Mount `<ActivityPanel fetchAggregation={...} />` inside the workbench layout |
| Dashboard aggregation endpoint (separate ticket) | `fetchPanelAggregation(): Promise<PanelAggregation>` in `src/mocks/mockAggregation.ts`, contract in `src/types.ts` | Replace the `fetchPanelAggregation` implementation with the real API client; keep the `PanelAggregation` contract. Funnel step names, metric labels and page names are verbatim from the ticket scope |

`PAGE_NAME_MAP` maintenance: add new page paths to `src/pageNameMap.ts`. The
`KnownPagePath` union type is derived from the map keys, so consumer code
referencing a wrong path fails at compile time. Unknown paths coming from data
render as-is (`displayName()` never throws); `null`/`undefined` render `—`.

## Test environment note

jsdom has no canvas, so unit/component tests mock the `echarts` module and
assert the captured option payloads (chart options, label formatters, axes,
in-chart empty hint); the `EChart` wrapper degrades to an empty container when
`echarts.init` throws. Real rendering is verified in Chromium — both screenshots
in `screenshots/` were taken from the production build served by `vite preview`.
