"use client";

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ChartData {
  name: string;
  value: number;
  completed?: number;
  total?: number;
}

interface TooltipPayload {
  name: string;
  value: number;
  color?: string;
  payload?: ChartData;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
  unit?: string;
}

interface AnalyticsChartProps {
  data: ChartData[];
  type?: "line" | "bar";
  color?: string;
  label?: string;
  unit?: string;
  maxValue?: number;
  emptyMessage?: string;
}

function CustomTooltip({ active, payload, label, unit = "" }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-zinc-100 bg-white px-3 py-2 text-xs shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
      <p className="mb-1 font-semibold text-zinc-700 dark:text-zinc-300">{label}</p>
      {payload.map((point) => (
        <p key={point.name} style={{ color: point.color }}>
          {point.name}:{" "}
          <span className="font-bold">
            {point.value}
            {unit}
          </span>
          {point.payload?.completed !== undefined && point.payload?.total !== undefined ? (
            <span className="ml-1 text-zinc-500 dark:text-zinc-400">
              ({point.payload.completed}/{point.payload.total})
            </span>
          ) : null}
        </p>
      ))}
    </div>
  );
}

export function AnalyticsChart({
  data,
  type = "bar",
  color = "#6366f1",
  label = "Value",
  unit = "",
  maxValue,
  emptyMessage = "No data yet.",
}: AnalyticsChartProps) {
  const hasData = data.some((point) => point.value > 0);
  const yAxisDomain = maxValue ? [0, maxValue] : undefined;
  const tickFormatter = (value: number) => `${value}${unit}`;

  if (!data.length || !hasData) {
    return (
      <div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 text-center text-sm text-zinc-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
        <p className="max-w-xs">{emptyMessage}</p>
      </div>
    );
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a30" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#71717a" }} axisLine={false} tickLine={false} />
          <YAxis
            allowDecimals={false}
            domain={yAxisDomain}
            tick={{ fontSize: 11, fill: "#71717a" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={tickFormatter}
          />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={{ fill: color, r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 2, stroke: "white" }}
            name={label}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a30" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#71717a" }} axisLine={false} tickLine={false} />
        <YAxis
          allowDecimals={false}
          domain={yAxisDomain}
          tick={{ fontSize: 11, fill: "#71717a" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={tickFormatter}
        />
        <Tooltip content={<CustomTooltip unit={unit} />} />
        <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} name={label} maxBarSize={64} activeBar={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
