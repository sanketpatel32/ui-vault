// UI Vault example · Recharts 3.10.1 (MIT) · 2026-12-28
// https://recharts.github.io/en-US/api/RadarChart/
"use client";
import {
  ResponsiveContainer,
  Tooltip,
  RadarChart,
  Radar,
  PolarAngleAxis,
  PolarGrid,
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
        <RadarChart data={data} outerRadius="68%">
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
          <PolarGrid stroke="currentColor" strokeOpacity={0.18} />
          <PolarAngleAxis
            dataKey="label"
            fontSize={11}
            tick={{ fill: "currentColor" }}
            tickFormatter={(v) => String(v).slice(0, 10)}
          />
          <Radar
            dataKey="value"
            name={primary}
            isAnimationActive={false}
            stroke={accent}
            strokeWidth={2}
            fill={accent}
            fillOpacity={0.22}
          />
          {comparison && (
            <Radar
              dataKey="other"
              name={comparison}
              isAnimationActive={false}
              stroke={secondary}
              strokeWidth={2}
              fill={secondary}
              fillOpacity={0.22}
            />
          )}
        </RadarChart>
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
        title: "Team strengths",
        primary: "Product",
        comparison: "Growth",
        accent: "#a78bfa",
        data: [
          { label: "Design", value: 90, other: 50 },
          { label: "Writing", value: 55, other: 85 },
          { label: "Data", value: 80, other: 45 },
          { label: "Sales", value: 35, other: 95 },
          { label: "Research", value: 80, other: 42 },
          { label: "Code", value: 78, other: 50 },
        ],
      }}
    />
  );
}
