// UI Vault example · Recharts 3.10.1 (MIT) · 2026-12-28
// https://recharts.github.io/en-US/api/AreaChart/
"use client";
import {
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Area,
} from "recharts";

type ChartProps = {
  title: string;
  primary: string;
  comparison?: string;
  accent: string;
  additionalColors?: string[];
  data: { label: string; value: number; other?: number }[];
};

export function Chart({ title, primary, comparison, accent, additionalColors, data }: ChartProps) {
  const secondary = additionalColors?.[0] ?? (accent === "#f59e0b" ? "#818cf8" : "#f59e0b");
  return (
    <figure
      style={{
        margin: 0,
        width: "100%",
        minWidth: 0,
        maxWidth: 500,
        padding: 16,
        boxSizing: "border-box",
        border: "1px solid #8883",
        borderRadius: 16,
        background: "light-dark(#fff,#18181b)",
        color: "light-dark(#18181b,#fafafa)",
        fontFamily: "system-ui,sans-serif",
        overflowWrap: "anywhere",
      }}
    >
      <figcaption style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>{title}</figcaption>
      <ResponsiveContainer width="100%" height={172}>
        <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <Tooltip
            isAnimationActive={false}
            cursor={{
              stroke: "currentColor",
              strokeOpacity: 0.3,
              fill: "currentColor",
              fillOpacity: 0.07,
            }}
            contentStyle={{
              background: "#18181b",
              color: "#fff",
              border: "1px solid #52525b",
              borderRadius: 10,
              fontSize: 12,
            }}
            itemStyle={{ color: "#fff" }}
          />
          <CartesianGrid
            vertical={false}
            horizontal={true}
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeDasharray="3 4"
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            minTickGap={10}
            fontSize={11}
            tick={{ fill: "currentColor", opacity: 0.72 }}
            tickFormatter={(v) => String(v).slice(0, 12)}
          />
          <YAxis
            width={36}
            tickFormatter={(v) => Intl.NumberFormat("en", { notation: "compact" }).format(v)}
            tickLine={false}
            axisLine={false}
            fontSize={11}
            tick={{ fill: "currentColor", opacity: 0.72 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            name={primary}
            isAnimationActive={false}
            stroke={accent}
            strokeWidth={2.5}
            fill={accent}
            fillOpacity={0.18}
          />
          {comparison && (
            <Area
              type="monotone"
              dataKey="other"
              name={comparison}
              isAnimationActive={false}
              stroke={secondary}
              strokeWidth={2.5}
              fill={secondary}
              fillOpacity={0.18}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12, marginTop: 8 }}>
        <span>
          <span style={{ color: accent }}>● </span>
          {primary}
        </span>
        {comparison && (
          <span>
            <span style={{ color: secondary }}>● </span>
            {comparison}
          </span>
        )}
      </div>
    </figure>
  );
}

export default function Preview() {
  return (
    <Chart
      {...{
        title: "Weekly traffic",
        primary: "Visitors",
        comparison: "Returning",
        accent: "#38bdf8",
        data: [
          { label: "Mon", value: 42, other: 18 },
          { label: "Tue", value: 56, other: 34 },
          { label: "Wed", value: 35, other: 15 },
          { label: "Thu", value: 65, other: 35 },
          { label: "Fri", value: 58, other: 23 },
          { label: "Sat", value: 87, other: 49 },
          { label: "Sun", value: 76, other: 40 },
        ],
      }}
    />
  );
}
