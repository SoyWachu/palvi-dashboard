import "./WinRateGauge.css";

interface Props {
  value: number | null;
}

export function WinRateGauge({ value }: Props) {
  if (value === null) return <div className="gauge-empty">Sin datos</div>;
  const pct = Math.min(100, Math.max(0, value));
  const signal = pct >= 40 ? "good" : pct >= 25 ? "warn" : "bad";
  const R = 60;
  const cx = 80;
  const cy = 80;
  const startAngle = -200;
  const endAngle = 20;
  const totalArc = endAngle - startAngle;
  const fillAngle = startAngle + (totalArc * pct) / 100;
  function polar(angle: number, r: number) {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  const s = polar(startAngle, R);
  const e = polar(endAngle, R);
  const f = polar(fillAngle, R);
  const largeArc = totalArc > 180 ? 1 : 0;
  const fillLarge = Math.abs(fillAngle - startAngle) > 180 ? 1 : 0;
  const colors = {
    good: "var(--color-good)",
    warn: "var(--color-warn)",
    bad: "var(--color-bad)",
  };
  return (
    <div className="gauge">
      <svg viewBox="0 0 160 100" className="gauge-svg">
        <path
          d={`M ${s.x} ${s.y} A ${R} ${R} 0 ${largeArc} 1 ${e.x} ${e.y}`}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M ${s.x} ${s.y} A ${R} ${R} 0 ${fillLarge} 1 ${f.x} ${f.y}`}
          fill="none"
          stroke={colors[signal]}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          className="gauge-value"
          fill={colors[signal]}
        >
          {pct.toFixed(0)}%
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          className="gauge-sublabel"
          fill="var(--color-muted)"
        >
          win rate
        </text>
      </svg>
      <div className={`gauge-signal signal-${signal}`}>
        {signal === "good" && "Excelente cierre"}
        {signal === "warn" && "Margen ajustado"}
        {signal === "bad" && "Cierre crítico"}
      </div>
    </div>
  );
}
