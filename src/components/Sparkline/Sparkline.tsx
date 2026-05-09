import type { Direction } from "../../types";
import "./Sparkline.css";

interface Props {
  values: (number | null)[];
  direction: Direction;
}

export function Sparkline({ values, direction }: Props) {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length < 2) return <div className="sparkline-empty" />;
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const range = max - min || 1;
  const W = 120;
  const H = 32;
  const pts = values
    .map((v, i) => {
      if (v === null) return null;
      const x = (i / (values.length - 1)) * W;
      const y = H - ((v - min) / range) * H;
      return `${x},${y}`;
    })
    .filter(Boolean)
    .join(" ");
  const recent = valid.slice(-5);
  const earlier = valid.slice(-10, -5);
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const earlierAvg = earlier.length
    ? earlier.reduce((a, b) => a + b, 0) / earlier.length
    : recentAvg;
  const improving =
    direction === "higher_is_better"
      ? recentAvg >= earlierAvg
      : recentAvg <= earlierAvg;
  const color = improving ? "var(--color-good)" : "var(--color-bad)";
  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
    >
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
