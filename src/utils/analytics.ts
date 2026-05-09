import type {
  Dataset,
  MetricKey,
  ComputedKPI,
  FunnelStep,
  Alert,
  Direction,
} from "../types";
import {
  KPI_RECENT_DAYS,
  FUNNEL_DAYS,
  WIN_RATE_DAYS,
  CHART_DAYS,
  RESPONSE_TIME_CRITICAL,
  STALE_DEALS_CRITICAL,
  WIN_RATE_BAD,
} from "./constants";

function avg(vals: (number | null)[]): number | null {
  const valid = vals.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function sum(vals: (number | null)[]): number {
  return vals.reduce<number>((a, b) => a + (b ?? 0), 0);
}

export function getMetricValues(
  dataset: Dataset,
  key: MetricKey,
  lastN: number,
): (number | null)[] {
  return dataset.days.slice(-lastN).map((d) => d.metrics[key] ?? null);
}

function signalFromDelta(
  delta: number | null,
  direction: Direction,
): ComputedKPI["signal"] {
  if (delta === null) return "neutral";
  const degraded = direction === "higher_is_better" ? delta < 0 : delta > 0;
  const improved = direction === "higher_is_better" ? delta > 0 : delta < 0;
  const magnitude = Math.abs(delta);
  if (degraded && magnitude > 15) return "bad";
  if (degraded && magnitude > 5) return "warn";
  if (improved && magnitude > 10) return "good";
  return "neutral";
}

export function computeKPIs(dataset: Dataset): ComputedKPI[] {
  return dataset.metadata.metrics.map((meta) => {
    const key = meta.key as MetricKey;
    const recent = getMetricValues(dataset, key, KPI_RECENT_DAYS);
    const prior = getMetricValues(dataset, key, KPI_RECENT_DAYS * 2).slice(
      0,
      KPI_RECENT_DAYS,
    );
    const sparkline = getMetricValues(dataset, key, 30);
    const recentAvg = avg(recent);
    const priorAvg = avg(prior);
    const delta =
      recentAvg !== null && priorAvg !== null && priorAvg !== 0
        ? ((recentAvg - priorAvg) / priorAvg) * 100
        : null;
    return {
      key,
      label: meta.label,
      unit: meta.unit,
      direction: meta.direction,
      description: meta.description,
      recent: recentAvg,
      prior: priorAvg,
      delta,
      signal: signalFromDelta(delta, meta.direction),
      sparkline,
    };
  });
}

export function computeFunnel(dataset: Dataset): FunnelStep[] {
  const last = dataset.days.slice(-FUNNEL_DAYS);
  const traffic = sum(last.map((d) => d.metrics["traffic"]));
  const leads = sum(last.map((d) => d.metrics["leads_created"]));
  const qualified = sum(last.map((d) => d.metrics["leads_qualified"]));
  const deals = sum(last.map((d) => d.metrics["deals_created"]));
  const won = sum(last.map((d) => d.metrics["deals_won"]));
  return [
    { label: "Tráfico", value: traffic, rate: null },
    {
      label: "Leads",
      value: leads,
      rate: traffic > 0 ? (leads / traffic) * 100 : null,
    },
    {
      label: "Calificados",
      value: qualified,
      rate: leads > 0 ? (qualified / leads) * 100 : null,
    },
    {
      label: "Deals",
      value: deals,
      rate: qualified > 0 ? (deals / qualified) * 100 : null,
    },
    {
      label: "Ganados",
      value: won,
      rate: deals > 0 ? (won / deals) * 100 : null,
    },
  ];
}

export function computeWinRate(
  dataset: Dataset,
  lastN = WIN_RATE_DAYS,
): number | null {
  const last = dataset.days.slice(-lastN);
  const won = sum(last.map((d) => d.metrics["deals_won"]));
  const lost = sum(last.map((d) => d.metrics["deals_lost"]));
  const total = won + lost;
  if (total === 0) return null;
  return (won / total) * 100;
}

export function generateAlerts(dataset: Dataset): Alert[] {
  const alerts: Alert[] = [];
  const kpis = computeKPIs(dataset);
  const kpiMap = Object.fromEntries(kpis.map((k) => [k.key, k]));

  const rt = kpiMap["avg_response_time_min"];
  if (rt.recent !== null && rt.recent > RESPONSE_TIME_CRITICAL) {
    alerts.push({
      severity: "critical",
      message: `Tiempo de respuesta crítico: ${rt.recent.toFixed(0)} min promedio. Mata la conversión.`,
      metric: "avg_response_time_min",
    });
  } else if (rt.signal === "bad") {
    alerts.push({
      severity: "warning",
      message: `Tiempo de respuesta subiendo ${Math.abs(rt.delta ?? 0).toFixed(0)}% vs semana anterior.`,
      metric: "avg_response_time_min",
    });
  }

  const stale = kpiMap["stale_deals"];
  if (stale.recent !== null && stale.recent > STALE_DEALS_CRITICAL) {
    alerts.push({
      severity: "critical",
      message: `${stale.recent.toFixed(0)} deals estancados >60 días. Pipeline bloqueado.`,
      metric: "stale_deals",
    });
  } else if (stale.signal === "bad") {
    alerts.push({
      severity: "warning",
      message: `Deals estancados crecieron ${Math.abs(stale.delta ?? 0).toFixed(0)}% esta semana.`,
      metric: "stale_deals",
    });
  }

  const tickets = kpiMap["support_tickets_opened"];
  if (tickets.delta !== null && tickets.delta > 30) {
    alerts.push({
      severity: "warning",
      message: `Tickets de soporte +${tickets.delta.toFixed(0)}% vs semana anterior.`,
      metric: "support_tickets_opened",
    });
  }

  const winRate = computeWinRate(dataset);
  const priorWinRate = computeWinRate({
    ...dataset,
    days: dataset.days.slice(0, -WIN_RATE_DAYS),
  });
  if (winRate !== null && winRate < WIN_RATE_BAD) {
    alerts.push({
      severity: "critical",
      message: `Win rate del ${winRate.toFixed(0)}% — menos de 1 de cada 4 deals se cierra.`,
      metric: "deals_won",
    });
  } else if (
    winRate !== null &&
    priorWinRate !== null &&
    winRate > priorWinRate * 1.15
  ) {
    alerts.push({
      severity: "info",
      message: `Win rate mejorando: ${winRate.toFixed(0)}% vs ${priorWinRate.toFixed(0)}% el mes anterior.`,
      metric: "deals_won",
    });
  }

  const cycle = kpiMap["avg_deal_cycle_days"];
  if (
    cycle.signal === "bad" &&
    cycle.delta !== null &&
    Math.abs(cycle.delta) > 20
  ) {
    alerts.push({
      severity: "warning",
      message: `Ciclo de ventas +${Math.abs(cycle.delta).toFixed(0)}% — deals tardando más en cerrar.`,
      metric: "avg_deal_cycle_days",
    });
  }

  return alerts;
}

export function getChartData(
  dataset: Dataset,
  key: MetricKey,
  lastN = CHART_DAYS,
) {
  return dataset.days
    .slice(-lastN)
    .map((d) => ({ date: d.date, value: d.metrics[key] }));
}
