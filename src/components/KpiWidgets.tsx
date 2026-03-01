interface KpiRingProps {
  value: string;
  percentage: number;
  color: string;
  label?: string;
}

const KpiRing = ({ value, percentage, color, label }: KpiRingProps) => {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-[68px] h-[68px]">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 68 68">
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="4"
          />
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[11px] font-semibold text-foreground">{value}</span>
        </div>
      </div>
      {label && <span className="text-[9px] text-muted-foreground">{label}</span>}
    </div>
  );
};

const KpiWidgets = () => {
  const kpis = [
    { value: "$8.22", percentage: 65, color: "#AEC6CF", label: "Budget" },
    { value: "$8.22", percentage: 72, color: "#FFB7B2", label: "Savings" },
    { value: "10.8%", percentage: 45, color: "#B2E2D2", label: "Growth" },
    { value: "0.0%", percentage: 0, color: "#FFDAC1", label: "Missed" },
    { value: "0.0%", percentage: 0, color: "#D4C5F9", label: "Penalty" },
  ];

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-around">
        {kpis.map((kpi, i) => (
          <KpiRing key={i} {...kpi} />
        ))}
      </div>
    </div>
  );
};

export default KpiWidgets;
