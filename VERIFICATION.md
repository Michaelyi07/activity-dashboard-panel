# Verification — activity panel (charts and page ranking)

## Environment

- Windows 10 (10.0.19045); Node v22.22.2; npm 10.9.7
- Installed dependency versions (npm registry, install date 2026-11-28):
  react 18.3.1, react-dom 18.3.1, echarts 5.6.0, typescript 5.6.3,
  vite 6.4.3, vitest 3.2.7, jsdom 25.0.1, @testing-library/react 16.3.3,
  @testing-library/dom 10.4.2, @testing-library/jest-dom 6.9.1,
  @vitejs/plugin-react 4.7.0

## Strict type check (real run)

```text
$ npx tsc --noEmit
(no output, exit code 0 — zero type errors under strict mode)
```

## Unit / component tests (real run, jsdom via Vitest)

```text
$ npx vitest run
 ✓ tests/mock.test.ts (6 tests) 326ms
   ✓ mock aggregation (interface stub) > fetchPanelAggregation resolves to the mock payload (stub swap point)  304ms
 ✓ tests/topPages.test.tsx (7 tests) 556ms
 ✓ tests/panel.test.tsx (7 tests) 595ms
   ✓ ActivityPanel state machine > ready: populated data renders cards, line, BOTH funnels and the table  325ms
 ✓ tests/funnel.test.tsx (11 tests) 346ms
 ✓ tests/metricCards.test.tsx (5 tests) 116ms
 ✓ tests/line.test.tsx (4 tests) 218ms
 ✓ tests/pageName.test.ts (6 tests) 10ms

 Test Files  7 passed (7)
      Tests  46 passed (46)
   Start at  22:12:48
   Duration  17.75s (transform 634ms, setup 4.12s, collect 5.95s, tests 2.17s, environment 25.78s, prepare 3.23s)
```

Coverage mapping to the acceptance criteria:

- AC-1 (both funnel groups labeled with user counts and conversion rates):
  `tests/funnel.test.tsx` — 资源大厅 option asserts `1280人 · 100%` /
  `216人 · 16.9%` and step names `['浏览','对接请求']`; 活动 option asserts
  `1850人 · 100%` / `342人 · 18.5%` / `289人 · 84.5%` and step names
  `['浏览','报名','签到']`; both chart containers asserted present; every step
  (including the last) carries both numbers. Screenshot evidence:
  `screenshots/panel_populated.png` shows both groups with every step labeled.
- AC-2 (paths not in the mapping table displayed as-is without errors, unit
  test): `tests/pageName.test.ts` — mapped path → Chinese name, unmapped path →
  raw string unchanged, null/undefined → `—`, no throw on any input;
  `tests/topPages.test.tsx` asserts the UI layer renders an unmapped path
  (`/q4-roadshow-landing`) as-is.
- AC-3 (screenshot of the empty data state): `screenshots/panel_empty.png` —
  every chart still renders axes with an in-chart 暂无数据 hint, empty-state
  banners for cards/table, table headers kept; asserted by
  `tests/panel.test.tsx` (empty state machine test) and
  `tests/funnel.test.tsx` / `tests/line.test.tsx` (empty option graphic hint).

## Production build (real run)

```text
$ npm run build
dist/assets/index-Da8FIgZ7.js   1,191.14 kB │ gzip: 394.20 kB
dist/assets/index-De_zrRM6.css    1.51 kB │ gzip:   0.66 kB
✓ built in 15.77s
```

## Screenshots (real Chromium rendering)

Both screenshots were taken from the production build (`vite preview`) in
headless Chromium at 1440px viewport, full page:

- `screenshots/panel_populated.png` — populated state: two metric cards with
  环比 arrows, 日活/月活 line chart, both funnel groups with every step labeled
  (headcount · conversion rate), top-10 table with Chinese page names and
  inline PV/UV bars (one unmapped path shown as-is).
- `screenshots/panel_empty.png` — empty state (`/?mode=empty`): 暂无数据 banners
  and in-chart hints, axes and table headers kept, metric cards show 环比 —.

## Known test-environment caveat (documented, not a defect)

jsdom has no canvas, so `echarts.init` throws there; unit/component tests mock
the `echarts` module and assert the captured option payloads (label formatters,
axes, in-chart hints). The `EChart` wrapper catches that failure and renders an
empty container. Real canvas rendering is exercised by the Chromium screenshots
above, taken from the same production build.
