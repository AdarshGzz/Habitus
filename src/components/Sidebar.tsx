import { User } from "lucide-react";

const HABITS_LIST = [
  { name: "Exercise / Gymnastics", color: "bg-chart-blue" },
  { name: "Environmental Awareness & Education", color: "bg-pale-mint" },
  { name: "Mindfulness", color: "bg-dusty-rose" },
  { name: "Master 10-15 minutes Meditation", color: "bg-soft-amber" },
  { name: "Communicate Time Commitment Sessions", color: "bg-lavender" },
];

const TOP_HABITS = [
  { name: "Focus 15 minutes on a task", progress: 95 },
  { name: "Weigh 3 glass of water carefully", progress: 88 },
  { name: "Review all observations", progress: 85 },
  { name: "Sustainable measurements", progress: 82 },
  { name: "Progressive development goals", progress: 78 },
  { name: "Invest 5 minutes on papers", progress: 75 },
  { name: "Morning Concentration", progress: 72 },
  { name: "Transcribe 10 minutes notes", progress: 68 },
  { name: "Focus 10 15 minutes", progress: 65 },
  { name: "Read first 2 patterns", progress: 60 },
];

const Sidebar = () => {
  return (
    <div className="space-y-4">
      {/* Profile */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex gap-1">
            <button className="px-3 py-1 text-[10px] font-semibold bg-soft-amber text-foreground rounded-md">
              Quarters
            </button>
            <button className="px-3 py-1 text-[10px] font-medium text-muted-foreground rounded-md hover:bg-muted">
              Years
            </button>
            <button className="px-3 py-1 text-[10px] font-medium text-muted-foreground rounded-md hover:bg-muted">
              Filtered
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-5 h-5 text-primary-foreground/60" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Sarah in January files</p>
            <p className="text-[10px] text-muted-foreground">Username v</p>
          </div>
        </div>
      </div>

      {/* Daily Habits Checklist */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Daily Habits
        </h3>
        <div className="space-y-2">
          {HABITS_LIST.map((habit, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${habit.color}`} />
              <span className="text-[10px] text-foreground">{habit.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top 10 Habits */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Top 10 Habits
        </h3>
        <div className="space-y-[6px]">
          <div className="flex items-center text-[9px] text-muted-foreground font-medium mb-1">
            <span className="w-4">#</span>
            <span className="flex-1">Every Aspects</span>
            <span className="w-12 text-right">Progress</span>
          </div>
          {TOP_HABITS.map((habit, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="text-[9px] text-muted-foreground w-4">{i + 1}</span>
              <div className="flex-1">
                <p className="text-[9px] text-foreground truncate">{habit.name}</p>
              </div>
              <span className="text-[9px] text-muted-foreground w-10 text-right">
                {habit.progress}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
