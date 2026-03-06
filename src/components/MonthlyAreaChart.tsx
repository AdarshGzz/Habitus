import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useHabits } from "@/hooks/useHabits";
import { useDashboard } from "@/context/DashboardContext";

const MonthlyAreaChart = () => {
  const { data: analytics } = useAnalytics();
  const { data: habits = [] } = useHabits();
  const { view, selectedCategoryId } = useDashboard();

  const totalHabits = selectedCategoryId
    ? habits.filter((h) => h.category_id === selectedCategoryId).length
    : habits.length;

  let chartData: any[] = [];

  if (view === "years") {
    // Build chart data from monthly_stats
    chartData = (analytics?.monthly_stats ?? []).map((point) => {
      // point.month is "YYYY-MM"
      const date = new Date(point.month + "-01");
      const monthShort = date.toLocaleDateString("en-US", { month: "short" });
      return {
        label: monthShort,
        pct: totalHabits > 0
          ? Math.round((Number(point.completed_count) / (totalHabits * 30)) * 100)
          : 0,
      };
    });
  } else {
    // Build chart data from daily_stats
    chartData = (analytics?.daily_stats ?? []).map((point) => ({
      label: parseInt(point.date.slice(8, 10)).toString(),
      pct:
        totalHabits > 0
          ? Math.round((Number(point.completed_count) / totalHabits) * 100)
          : 0,
    }));
  }

  return (
    <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5 h-[180px]">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
          Momentum
        </h3>
        {analytics && (
          <span className="text-[10px] text-muted-foreground">
            {analytics.score}% avg
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#AEC6CF" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#AEC6CF" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: "#6b7280" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              background: "#1a1a2e",
              border: "1px solid #2a2a4a",
              borderRadius: "8px",
              fontSize: "11px",
              color: "#e2e8f0",
            }}
            itemStyle={{ color: "#e2e8f0" }}
            labelStyle={{ color: "#94a3b8", fontWeight: 600, marginBottom: 4 }}
            cursor={{ stroke: "rgba(255,255,255,0.05)", strokeWidth: 2 }}
            formatter={(val: number) => [`${val}%`, "Completion"]}
            labelFormatter={(label) => view === "years" ? label : `Day ${label}`}
          />
          <Area
            type="monotone"
            dataKey="pct"
            stroke="#AEC6CF"
            strokeWidth={2}
            fill="url(#areaGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyAreaChart;
