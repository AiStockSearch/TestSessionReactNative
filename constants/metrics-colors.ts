// Цвета и пороги для метрик

import { Colors } from './theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const METRIC_COLORS_LIGHT = {
  success: '#4CAF50',
  warning: '#FFC107',
  error: '#F44336',
  neutral: '#9E9E9E',
  primary: '#0a7ea4',
} as const;

export const METRIC_COLORS_DARK = {
  success: '#66BB6A',
  warning: '#FFCA28',
  error: '#EF5350',
  neutral: '#757575',
  primary: '#0a7ea4',
} as const;

export function getMetricColors() {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? METRIC_COLORS_DARK : METRIC_COLORS_LIGHT;
}

export const METRIC_THRESHOLDS = {
  jsErrors: { warning: 1, error: 3 },
  failedRequests: { warning: 1, error: 4 },
  pendingRequests: { warning: 1, error: 2 },
  rageClicks: { warning: 1, error: 3 },
  deadClicks: { warning: 1, error: 3 },
} as const;

export type MetricType = keyof typeof METRIC_THRESHOLDS;

export function getMetricColor(
  type: MetricType,
  value: number,
  colorScheme?: 'light' | 'dark',
): string {
  const colors = colorScheme === 'dark' ? METRIC_COLORS_DARK : METRIC_COLORS_LIGHT;
  const thresholds = METRIC_THRESHOLDS[type];

  if (value === 0) {
    return colors.success;
  }
  if (value >= thresholds.error) {
    return colors.error;
  }
  if (value >= thresholds.warning) {
    return colors.warning;
  }

  return colors.success;
}

export function getSeverityColor(
  severity: number,
  colorScheme?: 'light' | 'dark',
): string {
  const colors = colorScheme === 'dark' ? METRIC_COLORS_DARK : METRIC_COLORS_LIGHT;

  if (severity < 0.5) {
    return colors.success;
  }
  if (severity < 1.0) {
    return colors.warning;
  }
  return colors.error;
}
