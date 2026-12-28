// UI Vault example · Recharts 3.10.1 (MIT) · 2026-12-28
// https://recharts.github.io/en-US/api/PieChart/
"use client";
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";

type ChartProps = {
  title: string;
  primary: string;
  comparison?: string;
  accent: string;
  additionalColors?: string[];
  data: { label: string; value: number; other?: number }[];
};

export function Chart({ title, primary, accent, additionalColors, data }: ChartProps) {
  const palette = additionalColors
    ? [accent, ...additionalColors]
    : [accent, "#f59e0b", "#8b5cf6", "#2dd4bf", "#f472b6", "#84cc16", "#fb7185", "#a3a3a3"];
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
        <PieChart>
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
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius="53%"
            outerRadius="92%"
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((row, i) => (
              <Cell key={row.label + i} fill={palette[i % palette.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: "8px 0 0",
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 12px",
          fontSize: 12,
        }}
      >
        {data.map((row, i) => (
          <li key={row.label + i}>
            <span style={{ color: palette[i % palette.length] }}>● </span>
            {row.label} · {row.value}
          </li>
        ))}
      </ul>
      <span style={{ display: "block", marginTop: 4, fontSize: 12 }}>{primary}</span>
    </figure>
  );
}

export default function Preview() {
  return (
    <Chart
      {...{
        title: "Referral sources",
        primary: "Sessions",
        accent: "#38bdf8",
        data: [
          { label: "Direct", value: 42 },
          { label: "Search", value: 31 },
          { label: "Social", value: 19 },
          { label: "Other", value: 8 },
        ],
      }}
    />
  );
}
