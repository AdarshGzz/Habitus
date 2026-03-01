import { useState } from "react";

const HABITS = [
  "Repeat brain teasers",
  "Наименование мероприятий",
  "Integrated learning goals",
  "Master 10-15 minutes of stretches",
  "Read 8-10 pages of nonfiction",
  "Think more like 5 optimists",
  "Plan course take 5 afternoons",
  "Natural abstract paint sketching",
  "Research Spreadsheets",
  "Iterate 15 of spaces",
  "Nature Relaxation instruments",
  "Practice craft & imagination",
];

const WEEK_COLORS = [
  "bg-chart-blue",
  "bg-dusty-rose",
  "bg-pale-mint",
  "bg-soft-amber",
  "bg-lavender",
];

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// Pre-generate some random completed states
const generateInitialState = () => {
  const state: Record<string, boolean> = {};
  HABITS.forEach((_, hi) => {
    DAYS.forEach((d) => {
      state[`${hi}-${d}`] = Math.random() > 0.5;
    });
  });
  return state;
};

const HabitGrid = () => {
  const [completed, setCompleted] = useState<Record<string, boolean>>(generateInitialState);

  const toggleCell = (habitIdx: number, day: number) => {
    const key = `${habitIdx}-${day}`;
    setCompleted((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getWeekColor = (day: number) => {
    if (day <= 7) return 0;
    if (day <= 14) return 1;
    if (day <= 21) return 2;
    if (day <= 28) return 3;
    return 4;
  };

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm border border-border overflow-x-auto">
      <h3 className="text-sm font-semibold font-sans mb-3 text-foreground tracking-wide uppercase">
        Daily Habits
      </h3>
      {/* Week labels */}
      <div className="flex items-center mb-1">
        <div className="w-[180px] shrink-0" />
        {["Week 1", "Week 2", "Week 3", "Week 4", "W5"].map((w, i) => {
          const span = i < 4 ? 7 : 3;
          return (
            <div
              key={w}
              className="text-[9px] text-muted-foreground font-medium text-center"
              style={{ width: `${span * 22}px` }}
            >
              {w}
            </div>
          );
        })}
      </div>
      {/* Day numbers */}
      <div className="flex items-center mb-1">
        <div className="w-[180px] shrink-0 text-[9px] text-muted-foreground" />
        {DAYS.map((d) => (
          <div
            key={d}
            className="w-[20px] mx-[1px] text-center text-[8px] text-muted-foreground font-medium"
          >
            {d}
          </div>
        ))}
      </div>
      {/* Habit rows */}
      {HABITS.map((habit, hi) => (
        <div key={hi} className="flex items-center mb-[2px]">
          <div className="w-[180px] shrink-0 text-[10px] text-foreground truncate pr-2 flex items-center gap-1">
            <span className="text-muted-foreground font-medium w-4 text-right">{hi + 1}</span>
            <span className="truncate">{habit}</span>
          </div>
          {DAYS.map((d) => {
            const key = `${hi}-${d}`;
            const isCompleted = completed[key];
            const weekIdx = getWeekColor(d);
            return (
              <button
                key={d}
                onClick={() => toggleCell(hi, d)}
                className={`w-[20px] h-[16px] mx-[1px] rounded-[3px] border transition-all duration-150 ${
                  isCompleted
                    ? `${WEEK_COLORS[weekIdx]} border-transparent opacity-80`
                    : "bg-card border-border hover:border-primary/30"
                }`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default HabitGrid;
