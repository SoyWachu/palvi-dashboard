import type { Alert } from "../../types";
import "./AlertBanner.css";

interface Props {
  alerts: Alert[];
}
const icons = { critical: "⚠", warning: "◆", info: "◎" };

export function AlertBanner({ alerts }: Props) {
  return (
    <div className="alert-banner">
      <div className="alert-banner-title">Foco de hoy</div>
      <div className="alert-list">
        {alerts.map((a, i) => (
          <div key={i} className={`alert-item severity-${a.severity}`}>
            <span className="alert-icon">{icons[a.severity]}</span>
            <span className="alert-msg">{a.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
