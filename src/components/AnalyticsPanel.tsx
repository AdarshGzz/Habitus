import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useDashboard } from "@/context/DashboardContext";
import { cn } from "@/lib/utils";
import { resolveColor } from "@/lib/colors";

const AnalyticsPanel = () => {
  const { data: analytics, isLoading } = useAnalytics();
  const { setHighlightedHabitId, setSelectedCategoryId } = useDashboard();

  const score = analytics?.score ?? 0;
  const completed = analytics?.completed ?? 0;
  const possible = analytics?.possible ?? 1;
  const categoryStats = analytics?.category_stats ?? [];

  const circumference = 2 * Math.PI * 24;
  const strokeDashoffset = circumference * (1 - score / 100);

  const barData = categoryStats.map((c) => ({
    name: c.name,
    points: Number(c.total_points),
    color: resolveColor(c.color),
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
      {/* Progress Ring */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Habit Score
          </h3>
          {isLoading && (
            <span className="text-[9px] text-muted-foreground animate-pulse">updating…</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-[60px] h-[60px]">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="#2a2a3e" strokeWidth="5" />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="#FFB7B2"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold text-foreground">{score}%</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Habits</p>
            <p className="text-sm font-serif font-bold text-foreground">
              {completed} / {possible}
            </p>
          </div>
        </div>
      </div>

      {/* Category Points Bar Chart */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Category Points
        </h3>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              layout="vertical"
              margin={{ top: 0, right: 5, left: 0, bottom: 0 }}
              barSize={10}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 9, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip
                contentStyle={{
                  background: "#1a1a2e",
                  border: "1px solid #2a2a4a",
                  borderRadius: "8px",
                  fontSize: "11px",
                  color: "#e2e8f0",
                }}
                itemStyle={{ color: "#e2e8f0" }}
                labelStyle={{ color: "#94a3b8", fontWeight: 600 }}
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
                formatter={(val: number) => [val, "Points"]}
              />
              <Bar
                dataKey="points"
                radius={[0, 4, 4, 0]}
              >
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Table */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5 md:col-span-2 lg:col-span-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-2">
          Breakdown
        </h3>
        <div className="text-[9px]">
          <div className="flex items-center text-muted-foreground font-medium border-b border-border pb-1 mb-1">
            <span className="w-5">#</span>
            <span className="flex-1">Category</span>
            <span className="w-10 text-right">%</span>
            <span className="w-14 text-center">Freq</span>
            <span className="w-8 text-right">Pts</span>
          </div>
          {categoryStats.length === 0 && (
            <p className="text-muted-foreground italic py-1">No data yet</p>
          )}
          {categoryStats.map((c, i) => {
            const pct =
              Number(c.habit_count) > 0
                ? Math.round(
                  (Number(c.completed_count) /
                    (Number(c.habit_count) * 31)) *
                  100
                )
                : 0;
            return (
              <button
                key={c.id}
                className={cn(
                  "flex items-center w-full py-[3px] rounded hover:bg-muted/50 transition-colors text-left"
                )}
                onClick={() => {
                  setSelectedCategoryId(c.id);
                  setHighlightedHabitId(null);
                }}
                title={`Click to filter by ${c.name}`}
              >
                <span className="w-5 text-muted-foreground">{i + 1}</span>
                <span className="flex-1 text-foreground truncate">{c.name}</span>
                <span className="w-10 text-right text-muted-foreground">{pct}%</span>
                <span className="w-14 text-center text-muted-foreground">
                  {c.completed_count} / {c.habit_count}
                </span>
                <span className="w-8 text-right text-foreground">{c.total_points}</span>
              </button>
            );
          })}
        </div>
      </div>
      {/* Top Streaks */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5 md:col-span-2 lg:col-span-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3 flex items-center justify-between">
          <span>Top Streaks</span>
          <span className="text-orange-400 animate-pulse">🔥</span>
        </h3>
        <div className="space-y-2">
          {analytics?.top_habits?.filter(h => h.current_streak > 0).slice(0, 5).map((h) => (
            <div key={h.id} className="flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-2 truncate">
                <div
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: resolveColor(h.category_color) }}
                />
                <span className="text-foreground truncate">{h.name}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-muted-foreground font-mono">Cur: {h.current_streak}d</span>
                <span className="text-muted-foreground/50">|</span>
                <span className="text-muted-foreground font-mono">Best: {h.longest_streak}d</span>
              </div>
            </div>
          ))}
          {(!analytics?.top_habits || analytics.top_habits.filter(h => h.current_streak > 0).length === 0) && (
            <p className="text-[10px] text-muted-foreground italic py-2 text-center">
              No active streaks yet. Keep it up!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
