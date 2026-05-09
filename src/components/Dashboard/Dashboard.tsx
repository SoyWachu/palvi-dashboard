import { useMemo, useState } from "react";
import type { Dataset, DatasetKey, MetricKey } from "../../types";
import {
  computeKPIs,
  computeFunnel,
  computeWinRate,
  generateAlerts,
  getChartData,
} from "../../utils/analytics";
import { FOCUS_METRICS } from "../../utils/constants";
import { AlertBanner } from "../AlertBanner";
import { KPICard } from "../KPICard";
import { FunnelChart } from "../FunnelChart";
import { MetricChart } from "../MetricChart";
import { WinRateGauge } from "../WinRateGauge";
import "./Dashboard.css";

interface Props {
  dataset: Dataset;
  datasetKey: DatasetKey;
}

export function Dashboard({ dataset, datasetKey }: Props) {
  const [selectedMetric, setSelectedMetric] =
    useState<MetricKey>("leads_created");
  const kpis = useMemo(() => computeKPIs(dataset), [dataset]);
  const funnel = useMemo(() => computeFunnel(dataset), [dataset]);
  const winRate = useMemo(() => computeWinRate(dataset), [dataset]);
  const alerts = useMemo(() => generateAlerts(dataset), [dataset]);
  const chartData = useMemo(
    () => getChartData(dataset, selectedMetric),
    [dataset, selectedMetric],
  );
  const kpiMap = useMemo(
    () => Object.fromEntries(kpis.map((k) => [k.key, k])),
    [kpis],
  );

  const lastDay = dataset.days[dataset.days.length - 1];
  const dateStr = new Date(lastDay.date + "T12:00:00").toLocaleDateString(
    "es-CL",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  return (
    <main className="dashboard">
      <div className="dashboard-topbar">
        <div>
          <span className="dashboard-date-label">Reporte al</span>
          <span className="dashboard-date-value">{dateStr}</span>
        </div>
        <div className="dashboard-dataset-badge" data-ds={datasetKey}>
          Dataset {datasetKey}
        </div>
      </div>

      {alerts.length > 0 && <AlertBanner alerts={alerts} />}

      <section className="dashboard-section">
        <h2 className="dashboard-section-title">Embudo — últimos 30 días</h2>
        <FunnelChart steps={funnel} />
      </section>

      <section className="dashboard-section dashboard-two-col">
        <div className="dashboard-col">
          <h2 className="dashboard-section-title">Win Rate (30d)</h2>
          <WinRateGauge value={winRate} />
        </div>
        <div className="dashboard-col">
          <h2 className="dashboard-section-title">Métricas clave</h2>
          <div className="dashboard-focus-grid">
            {FOCUS_METRICS.map((key) => {
              const kpi = kpiMap[key];
              if (!kpi) return null;
              return (
                <KPICard
                  key={key}
                  kpi={kpi}
                  onClick={() => setSelectedMetric(key)}
                  selected={selectedMetric === key}
                />
              );
            })}
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <h2 className="dashboard-section-title">
          Todas las métricas — semana vs semana anterior
        </h2>
        <div className="dashboard-kpi-grid">
          {kpis.map((kpi) => (
            <KPICard
              key={kpi.key}
              kpi={kpi}
              onClick={() => setSelectedMetric(kpi.key)}
              selected={selectedMetric === kpi.key}
            />
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <h2 className="dashboard-section-title">
          Evolución 90 días —{" "}
          <span className="dashboard-chart-metric-name">
            {kpiMap[selectedMetric]?.label ?? selectedMetric}
          </span>
        </h2>
        <p className="dashboard-chart-hint">
          Haz clic en cualquier métrica para verla aquí.
        </p>
        <MetricChart
          data={chartData}
          direction={kpiMap[selectedMetric]?.direction ?? "higher_is_better"}
          unit={kpiMap[selectedMetric]?.unit ?? ""}
        />
      </section>
    </main>
  );
}
