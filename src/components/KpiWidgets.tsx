import { useAnalytics } from "@/hooks/useAnalytics";

interface KpiRingProps {
  value: string;
  percentage: number;
  color: string;
  label?: string;
}

const KpiRing = ({ value, percentage, color, label }: KpiRingProps) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-[56px] h-[56px]">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r={radius} fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-semibold text-foreground leading-tight text-center px-1">{value}</span>
        </div>
      </div>
      {label && <span className="text-[9px] text-muted-foreground font-medium tracking-wide">{label}</span>}
    </div>
  );
};

const KpiWidgets = () => {
  const { data: analytics } = useAnalytics();

  const score = analytics?.score ?? 0;
  const growth = analytics?.growth ?? 0;
  const missedToday = analytics?.missed_today ?? 0;
  const completed = analytics?.completed ?? 0;
  const possible = analytics?.possible ?? 0;

  const kpis = [
    {
      value: `${growth >= 0 ? "+" : ""}${growth}%`,
      percentage: Math.max(0, Math.min(growth + 50, 100)),
      color: "#B2E2D2", // chart-mint
      label: "Growth",
    },
    {
      value: `${score}%`,
      percentage: score,
      color: "#FFDAC1", // soft-amber
      label: "Score",
    },
    {
      value: `${completed}/${possible}`,
      percentage: possible > 0 ? (completed / possible) * 100 : 0,
      color: "#D4C5F9", // lavender
      label: "Completed",
    },
  ];

  return (
    <div className="bg-card/50 glass rounded-xl p-3 shadow-sm border border-white/5">
      <div className="flex items-center justify-around py-2">
        {kpis.map((kpi, i) => (
          <KpiRing key={i} {...kpi} />
        ))}
      </div>
    </div>
  );
};

export default KpiWidgets;
