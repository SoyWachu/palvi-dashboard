import type { DatasetKey, MetricKey } from '../types';

export const DATASETS: DatasetKey[] = ['A', 'B', 'C', 'D'];

export const FOCUS_METRICS: MetricKey[] = [
  'avg_response_time_min',
  'stale_deals',
  'avg_deal_cycle_days',
  'support_tickets_opened',
];

export const CHART_DAYS = 90;
export const KPI_RECENT_DAYS = 7;
export const FUNNEL_DAYS = 30;
export const WIN_RATE_DAYS = 30;

export const RESPONSE_TIME_CRITICAL = 45;
export const STALE_DEALS_CRITICAL = 120;
export const WIN_RATE_BAD = 25;
