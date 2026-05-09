import type { ComputedKPI } from "../../types";
import { Sparkline } from "../Sparkline";
import "./KPICard.css";

interface Props {
  kpi: ComputedKPI;
  onClick: () => void;
  selected: boolean;
}

function formatVal(val: number | null, unit: string): string {
  if (val === null) return "—";
  if (["visits", "leads", "deals", "tickets"].includes(unit))
    return Math.round(val).toLocaleString("es-CL");
  return val.toFixed(1);
}

function unitLabel(unit: string): string {
  const map: Record<string, string> = {
    visits: "visitas/día",
    leads: "leads/día",
    deals: "deals/día",
    min: "min",
    days: "días",
    tickets: "tickets/día",
    hours: "hrs",
  };
  return map[unit] ?? unit;
}

export function KPICard({ kpi, onClick, selected }: Props) {
  const { signal, delta, recent, unit, label, sparkline, direction } = kpi;
  const arrow = delta === null ? "" : delta > 0 ? "↑" : delta < 0 ? "↓" : "→";
  const pct = delta !== null ? `${Math.abs(delta).toFixed(1)}%` : "";
  return (
    <button
      className={`kpi-card signal-${signal} ${selected ? "selected" : ""}`}
      onClick={onClick}
      title={kpi.description}
    >
      <div className="kpi-card-top">
        <span className="kpi-card-label">{label}</span>
        <span
          className={`kpi-card-delta dir-${direction} delta-${delta !== null && delta > 0 ? "up" : "down"}`}
        >
          {arrow} {pct}
        </span>
      </div>
      <div className="kpi-card-value">
        {formatVal(recent, unit)}
        <span className="kpi-card-unit"> {unitLabel(unit)}</span>
      </div>
      <Sparkline values={sparkline} direction={direction} />
    </button>
  );
}
