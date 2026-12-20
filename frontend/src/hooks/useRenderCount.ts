import { useEffect } from "react";
declare global {
  interface Window {
    __renderMetrics?: Record<string, number>;
  }
}
/** Counts committed renders. Enable only for a controlled measurement build. */
export function useRenderCount(name: string) {
  useEffect(() => {
    if (import.meta.env.VITE_MEASURE_RENDERS === "true") {
      window.__renderMetrics ??= {};
      window.__renderMetrics[name] = (window.__renderMetrics[name] || 0) + 1;
    }
  });
}
