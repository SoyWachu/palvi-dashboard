import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { Direction } from "../../types";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import "./MetricChart.css";

interface DataPoint {
  date: string;
  value: number | null;
}
interface TooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}
interface Props {
  data: DataPoint[];
  direction: Direction;
  unit: string;
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  const date = label
    ? format(parseISO(label), "d MMM yyyy", { locale: es })
    : "";
  return (
    <div className="metric-chart-tooltip">
      <div className="metric-chart-tooltip-date">{date}</div>
      <div className="metric-chart-tooltip-val">
        {val !== null && val !== undefined
          ? Number(val).toLocaleString("es-CL")
          : "—"}
      </div>
    </div>
  );
}

export function MetricChart({ data, direction }: Props) {
  const color =
    direction === "higher_is_better"
      ? "var(--color-good)"
      : "var(--color-accent)";
  const withAvg = data.map((d, i) => {
    const slice = data
      .slice(Math.max(0, i - 6), i + 1)
      .map((x) => x.value)
      .filter((v): v is number => v !== null);
    const avg = slice.length
      ? slice.reduce((a, b) => a + b, 0) / slice.length
      : null;
    return { ...d, avg };
  });
  return (
    <div className="metric-chart">
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart
          data={withAvg}
          margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.18} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-border)"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            tickFormatter={(d) => {
              try {
                return format(parseISO(d), "dd/MM");
              } catch {
                return d;
              }
            }}
            interval={Math.floor(data.length / 6)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            width={40}
          />
          <Tooltip content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill="url(#areaGrad)"
            dot={false}
            connectNulls={false}
          />
          <Area
            type="monotone"
            dataKey="avg"
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            dot={false}
            opacity={0.7}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="metric-chart-legend">
        <span
          className="metric-chart-legend-dot"
          style={{ background: color }}
        />
        <span>Valor diario</span>
        <span
          className="metric-chart-legend-dot"
          style={{ background: color, opacity: 0.7 }}
        />
        <span>Media 7 días</span>
      </div>
    </div>
  );
}
