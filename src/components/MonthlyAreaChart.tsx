import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const data = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  value: Math.floor(Math.random() * 60) + 20 + Math.sin(i / 3) * 20,
}));

const MonthlyAreaChart = () => {
  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border h-[180px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#AEC6CF" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#AEC6CF" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="day"
            tick={{ fontSize: 9, fill: "#999" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: "#FDFBF7",
              border: "1px solid #e5e0d8",
              borderRadius: "8px",
              fontSize: "11px",
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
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
