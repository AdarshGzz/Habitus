import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useWeeklyData } from "@/hooks/useAnalytics";
import { useCategories } from "@/hooks/useHabits";
import { useDashboard } from "@/context/DashboardContext";
import { resolveColor } from "@/lib/colors";

const WEEK_LABELS = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];

const WeeklyBarChart = () => {
  const { data: weeklyRaw = [] } = useWeeklyData();
  const { data: categories = [] } = useCategories();
  const { setSelectedCategoryId } = useDashboard();

  // Build chart data: array of { week: "Week 1", [catName]: count, ... }
  const weekMap: Record<number, Record<string, number>> = {};
  for (const point of weeklyRaw) {
    const wk = Math.min(Math.ceil(Number(point.week_num)), 5);
    if (!weekMap[wk]) weekMap[wk] = {};
    weekMap[wk][point.category_name] =
      (weekMap[wk][point.category_name] || 0) + Number(point.count);
  }

  const chartData = WEEK_LABELS.map((label, i) => ({
    week: label,
    ...(weekMap[i + 1] || {}),
  }));

  // Color map from categories
  const colorMap: Record<string, string> = {};
  for (const cat of categories) {
    colorMap[cat.name] = resolveColor(cat.color);
  }

  return (
    <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
      {/* Category legend */}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <span
              className="w-2 h-2 rounded-sm shrink-0"
              style={{ backgroundColor: colorMap[cat.name] }}
            />
            {cat.name}
          </button>
        ))}
      </div>
      <div className="h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            barGap={1}
            barSize={10}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" vertical={false} />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 9, fill: "#6b7280" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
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
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
            />
            {categories.map((cat) => (
              <Bar
                key={cat.id}
                dataKey={cat.name}
                fill={colorMap[cat.name] || "#AEC6CF"}
                radius={[2, 2, 0, 0]}
                onClick={() => setSelectedCategoryId(cat.id)}
                style={{ cursor: "pointer" }}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyBarChart;
