import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const categories = [
  { name: "Photography", pct: 95, freq: "14 / 9", pts: 2 },
  { name: "Art Studies", pct: 88, freq: "11 / 7", pts: 1 },
  { name: "Reading", pct: 82, freq: "8 / 7", pts: 3 },
  { name: "Meditation", pct: 78, freq: "9 / 8", pts: 1 },
  { name: "Exercise", pct: 72, freq: "6 / 6", pts: 2 },
  { name: "Cooking", pct: 65, freq: "7 / 5", pts: 2 },
  { name: "Writing", pct: 60, freq: "4 / 27", pts: 1 },
  { name: "Music", pct: 55, freq: "5 / 4", pts: 2 },
  { name: "Languages", pct: 50, freq: "4 / 31", pts: 1 },
  { name: "Planning", pct: 45, freq: "3 / 3", pts: 2 },
];

const barData = categories.map((c) => ({
  name: c.name,
  value: c.pct,
}));

const AnalyticsPanel = () => {
  return (
    <div className="space-y-4">
      {/* Progress Card */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Daily Progress
          </h3>
          <div className="flex items-center gap-1">
            <span className="text-lg font-serif font-bold text-foreground">30.775</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Circular progress */}
          <div className="relative w-[60px] h-[60px]">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="#f0ece4" strokeWidth="5" />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="#FFB7B2"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 24}
                strokeDashoffset={2 * Math.PI * 24 * (1 - 0.69)}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold text-foreground">69%</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Habits</p>
            <p className="text-sm font-serif font-bold text-foreground">133 / 429</p>
          </div>
        </div>
      </div>

      {/* Daily Progress Bar Chart */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Daily Progress
        </h3>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              layout="vertical"
              margin={{ top: 0, right: 5, left: 0, bottom: 0 }}
              barSize={10}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 9, fill: "#888" }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Bar dataKey="value" fill="#AEC6CF" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-2">
          Daily Progress
        </h3>
        <div className="text-[9px]">
          <div className="flex items-center text-muted-foreground font-medium border-b border-border pb-1 mb-1">
            <span className="w-5">#</span>
            <span className="flex-1">Category</span>
            <span className="w-10 text-right">%</span>
            <span className="w-14 text-center">Freq</span>
            <span className="w-8 text-right">Pts</span>
          </div>
          {categories.map((c, i) => (
            <div key={i} className="flex items-center py-[3px]">
              <span className="w-5 text-muted-foreground">{i + 1}</span>
              <span className="flex-1 text-foreground">{c.name}</span>
              <span className="w-10 text-right text-muted-foreground">{c.pct}%</span>
              <span className="w-14 text-center text-muted-foreground">{c.freq}</span>
              <span className="w-8 text-right text-foreground">{c.pts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
