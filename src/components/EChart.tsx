// ECharts 渲染包装：负责 init/setOption/dispose 与容器自适应。
// jsdom 无 canvas，init 失败时静默降级（单测经 mock echarts 断言 option；
// 真实渲染由 Chromium 截图验证，见 VERIFICATION.md）。

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

export interface EChartProps {
  option: Record<string, unknown>;
  ariaLabel: string;
  testId?: string;
}

export function EChart({ option, ariaLabel, testId }: EChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    try {
      chartRef.current = echarts.init(el);
      chartRef.current.setOption(option);
    } catch {
      // 渲染环境无 canvas（如 jsdom）时降级为空容器，测试经 mock 覆盖。
      chartRef.current = null;
    }
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => chartRef.current?.resize()) : null;
    if (ro) {
      ro.observe(el);
    }
    return () => {
      ro?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, [option]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      data-testid={testId}
      style={{ width: '100%', height: 260 }}
    />
  );
}
