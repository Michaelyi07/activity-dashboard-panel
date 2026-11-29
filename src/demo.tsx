// 演示入口（截图与本地预览用）：vite dev / preview 服务下打开 index.html。
// ?mode=empty 渲染空数据态；默认渲染有数据态（虚构数据）。

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActivityPanel } from './components/ActivityPanel';
import { fetchPanelAggregation, EMPTY_AGGREGATION } from './mocks/mockAggregation';
import 'tdesign-react/es/style/index.css';
import './demo.css';

const mode = new URLSearchParams(window.location.search).get('mode');
const fetcher =
  mode === 'empty'
    ? () => Promise.resolve(EMPTY_AGGREGATION)
    : fetchPanelAggregation;

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ActivityPanel fetchAggregation={fetcher} />
    </StrictMode>
  );
}
