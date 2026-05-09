import type { FunnelStep } from "../../types";
import "./FunnelChart.css";

interface Props {
  steps: FunnelStep[];
}

export function FunnelChart({ steps }: Props) {
  const max = steps[0]?.value ?? 1;
  return (
    <div className="funnel">
      <div className="funnel-summary">
        {steps.map((step) => (
          <div key={step.label} className="funnel-kpi">
            <div className="funnel-kpi-value">
              {step.value.toLocaleString("es-CL")}
            </div>
            <div className="funnel-kpi-label">{step.label}</div>
            {step.rate !== null && (
              <div className="funnel-kpi-rate">→ {step.rate.toFixed(1)}%</div>
            )}
          </div>
        ))}
      </div>
      <div className="funnel-bars">
        {steps.map((step, i) => (
          <div key={step.label} className="funnel-bar-row">
            <div className="funnel-bar-label">{step.label}</div>
            <div className="funnel-bar-track">
              <div
                className="funnel-bar-fill"
                style={{
                  width: `${(step.value / max) * 100}%`,
                  opacity: 1 - i * 0.12,
                }}
              />
              <span className="funnel-bar-count">
                {step.value.toLocaleString("es-CL")}
              </span>
            </div>
            {step.rate !== null && (
              <div className="funnel-bar-rate">{step.rate.toFixed(1)}%</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
