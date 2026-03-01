import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

const generateWeekData = () => {
  return Array.from({ length: 7 }, (_, i) => ({
    day: ["M", "T", "W", "T", "F", "S", "S"][i],
    blue: Math.floor(Math.random() * 40) + 10,
    pink: Math.floor(Math.random() * 35) + 8,
    mint: Math.floor(Math.random() * 30) + 5,
    amber: Math.floor(Math.random() * 25) + 5,
  }));
};

const weeks = [
  { label: "Week 1", data: generateWeekData() },
  { label: "Week 2", data: generateWeekData() },
  { label: "Week 3", data: generateWeekData() },
  { label: "Week 4", data: generateWeekData() },
];

const allData = weeks.flatMap((w, wi) =>
  w.data.map((d, di) => ({ ...d, day: `${d.day}${wi > 0 ? `_${wi}` : ""}`, idx: wi * 7 + di }))
);

const WeeklyBarChart = () => {
  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
      <div className="flex items-center gap-4 mb-2">
        {weeks.map((w) => (
          <span key={w.label} className="text-[10px] text-muted-foreground font-medium">
            {w.label}
          </span>
        ))}
      </div>
      <div className="h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={allData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={1} barSize={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" vertical={false} />
            <XAxis dataKey="idx" tick={false} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: "#FDFBF7",
                border: "1px solid #e5e0d8",
                borderRadius: "8px",
                fontSize: "11px",
              }}
            />
            <Bar dataKey="blue" fill="#AEC6CF" radius={[2, 2, 0, 0]} />
            <Bar dataKey="pink" fill="#FFB7B2" radius={[2, 2, 0, 0]} />
            <Bar dataKey="mint" fill="#B2E2D2" radius={[2, 2, 0, 0]} />
            <Bar dataKey="amber" fill="#FFDAC1" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyBarChart;
