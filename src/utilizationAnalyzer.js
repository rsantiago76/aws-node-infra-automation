export function analyzeUtilization(metrics, threshold = 10) {
  return metrics.map((m) => ({
    ...m,
    threshold,
    recommendation:
      (m.avgCpu ?? 0) < threshold
        ? "Underutilized – consider downsizing, scheduling, or stopping"
        : "Utilization within acceptable range"
  }));
}
