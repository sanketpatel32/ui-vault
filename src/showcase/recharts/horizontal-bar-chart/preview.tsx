// UI Vault example · Recharts 3.10.1 (MIT) · 2026-12-28
// https://recharts.github.io/en-US/api/BarChart/
"use client";
import { ResponsiveContainer, Tooltip, BarChart, CartesianGrid, XAxis, YAxis, Bar } from "recharts";

type ChartProps = {
  title: string;
  primary: string;
  comparison?: string;
  accent: string;
  data: { label: string; value: number; other?: number }[];
};

export function Chart({ title, primary, accent, data }: ChartProps) {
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
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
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
            vertical={true}
            horizontal={false}
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeDasharray="3 4"
          />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            minTickGap={10}
            fontSize={11}
            tick={{ fill: "currentColor", opacity: 0.72 }}
          />
          <YAxis
            dataKey="label"
            type="category"
            width={67}
            tickFormatter={(v) => String(v).slice(0, 10)}
            tickLine={false}
            axisLine={false}
            fontSize={11}
            tick={{ fill: "currentColor", opacity: 0.72 }}
          />
          <Bar
            dataKey="value"
            name={primary}
            isAnimationActive={false}
            fill={accent}
            maxBarSize={34}
            radius={[0, 5, 5, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12, marginTop: 8 }}>
        <span>
          <span style={{ color: accent }}>● </span>
          {primary}
        </span>
      </div>
    </figure>
  );
}

export default function Preview() {
  return (
    <Chart
      {...{
        title: "Top markets",
        primary: "Customers",
        accent: "#f97316",
        data: [
          { label: "Berlin", value: 81 },
          { label: "Lisbon", value: 73 },
          { label: "Tokyo", value: 62 },
          { label: "Oslo", value: 51 },
          { label: "Mumbai", value: 40 },
        ],
      }}
    />
  );
}
