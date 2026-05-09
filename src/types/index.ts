export type MetricKey =
  | "traffic"
  | "leads_created"
  | "leads_qualified"
  | "deals_created"
  | "deals_won"
  | "deals_lost"
  | "avg_response_time_min"
  | "avg_deal_cycle_days"
  | "stale_deals"
  | "support_tickets_opened"
  | "support_avg_resolution_hours";

export type Direction = "higher_is_better" | "lower_is_better";

export interface MetricMeta {
  key: MetricKey;
  label: string;
  unit: string;
  direction: Direction;
  description: string;
}

export interface DayData {
  date: string;
  metrics: Record<MetricKey, number | null>;
}

export interface DatasetMeta {
  start_date: string;
  end_date: string;
  days: number;
  metrics: MetricMeta[];
}

export interface Dataset {
  metadata: DatasetMeta;
  days: DayData[];
}

export type DatasetKey = "A" | "B" | "C" | "D";

export type MetricsFile = Record<DatasetKey, Dataset>;

export interface ComputedKPI {
  key: MetricKey;
  label: string;
  unit: string;
  direction: Direction;
  description: string;
  // last 7 days avg
  recent: number | null;
  // prior 7 days avg
  prior: number | null;
  // % change
  delta: number | null;
  // is this a problem?
  signal: "good" | "warn" | "bad" | "neutral";
  // sparkline data (last 30 days)
  sparkline: (number | null)[];
}

export interface FunnelStep {
  label: string;
  value: number;
  rate: number | null; // conversion from previous step
}

export interface Alert {
  severity: "critical" | "warning" | "info";
  message: string;
  metric: MetricKey;
}
