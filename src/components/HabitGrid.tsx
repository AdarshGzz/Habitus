import { useState, useCallback } from "react";
import { useHabits } from "@/hooks/useHabits";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useCompletionSet, useToggleCompletion } from "@/hooks/useCompletions";
import { useDashboard } from "@/context/DashboardContext";
import { cn } from "@/lib/utils";
import NoteModal from "./NoteModal";
import { ManageHabitsModal } from "./ManageHabitsModal";
import { Settings2 } from "lucide-react";
import { resolveColor } from "@/lib/colors";

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const WEEK_COLORS = [
  "bg-chart-blue",
  "bg-dusty-rose",
  "bg-chart-mint",
  "bg-soft-amber",
  "bg-lavender",
  "bg-chart-green",
  "bg-chart-yellow",
  "bg-chart-pink",
];

function getWeekIdx(day: number): number {
  if (day <= 7) return 0;
  if (day <= 14) return 1;
  if (day <= 21) return 2;
  if (day <= 28) return 3;
  return 4;
}

const HabitGrid = () => {
  const { data: habits = [], isLoading } = useHabits();
  const { data: analytics } = useAnalytics();
  const completionSet = useCompletionSet();
  const toggleMutation = useToggleCompletion();
  const { selectedCategoryId, highlightedHabitId, month, year } = useDashboard();

  // Note modal state
  const [noteModal, setNoteModal] = useState<{
    habitId: number;
    habitName: string;
    date: string;
  } | null>(null);

  // Manage Habits modal state
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  const formatDate = useCallback(
    (day: number) =>
      `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    [month, year]
  );

  // Filter by selected category
  const filteredHabits = selectedCategoryId
    ? habits.filter((h) => h.category_id === selectedCategoryId)
    : habits;

  // Put highlighted habit at top
  const sortedHabits = highlightedHabitId
    ? [
      ...filteredHabits.filter((h) => h.id === highlightedHabitId),
      ...filteredHabits.filter((h) => h.id !== highlightedHabitId),
    ]
    : filteredHabits;

  const handleRightClick = (
    e: React.MouseEvent,
    habitId: number,
    habitName: string,
    day: number
  ) => {
    e.preventDefault();
    setNoteModal({ habitId, habitName, date: formatDate(day) });
  };

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <p className="text-xs text-muted-foreground animate-pulse">Loading habits…</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5 overflow-x-auto">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold font-sans text-foreground tracking-wide uppercase">
            Daily Habits
          </h3>
          <button
            onClick={() => setIsManageModalOpen(true)}
            className="flex flex-row items-center gap-1.5 text-[10px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/50 px-2 py-1 rounded-md transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Manage Habits
          </button>
        </div>
        {/* Grid Container */}
        <div className="min-w-[800px] w-full">
          {/* Week labels */}
          <div className="grid grid-cols-[180px_repeat(31,_minmax(0,_1fr))] gap-x-0.5 items-center mb-1">
            <div />
            {["Week 1", "Week 2", "Week 3", "Week 4", "W5"].map((w, i) => {
              const span = i < 4 ? 7 : 3;
              return (
                <div
                  key={w}
                  className="text-[10px] text-muted-foreground font-semibold text-center mt-2 mb-1 border-b border-border/50 pb-1"
                  style={{ gridColumn: `span ${span}` }}
                >
                  {w}
                </div>
              );
            })}
          </div>

          {/* Day numbers */}
          <div className="grid grid-cols-[180px_repeat(31,_minmax(0,_1fr))] gap-x-0.5 items-center mb-3">
            <div />
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[8px] text-muted-foreground font-medium">
                {d}
              </div>
            ))}
          </div>

          {/* Habit rows */}
          {sortedHabits.length === 0 && (
            <p className="text-xs text-muted-foreground italic py-2 pl-[200px]">
              No habits found. Run `npm run seed` to populate.
            </p>
          )}
          {sortedHabits.map((habit) => (
            <div
              key={habit.id}
              className="group grid grid-cols-[180px_repeat(31,_minmax(0,_1fr))] gap-x-0.5 items-center hover:bg-muted/30 py-1 px-2 -mx-2 rounded-lg transition-colors"
            >
              <div className="text-[11px] font-medium text-foreground truncate pl-2 pr-3 flex items-center justify-between w-full">
                <div className="flex items-center gap-2 truncate">
                  <div
                    className="w-3 h-3 rounded-[4px] shrink-0"
                    style={{ backgroundColor: resolveColor(habit.category_color) }}
                  />
                  <span className="truncate">{habit.name}</span>
                </div>
                {analytics?.streaks?.[habit.id]?.current > 0 && (
                  <div className="flex items-center gap-0.5 ml-2 shrink-0 px-1.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20">
                    <span className="text-[9px] font-bold text-orange-400">
                      {analytics.streaks[habit.id].current}
                    </span>
                    <span className="text-[10px] animate-pulse">🔥</span>
                  </div>
                )}
              </div>
              {DAYS.map((d) => {
                const date = formatDate(d);
                const isCompleted = completionSet.has(`${habit.id}|${date}`);
                const weekIdx = getWeekIdx(d);
                const isPending = toggleMutation.isPending;
                const glowColor = resolveColor(habit.category_color);

                return (
                  <button
                    key={d}
                    onClick={() => toggleMutation.mutate({ habitId: habit.id, date })}
                    onContextMenu={(e) => handleRightClick(e, habit.id, habit.name, d)}
                    disabled={isPending}
                    title={`${habit.name} — Day ${d}${isCompleted ? " ✓" : ""}\nRight-click to add note`}
                    style={isCompleted ? {
                      backgroundColor: glowColor,
                      boxShadow: `0 0 8px ${glowColor}80, 0 2px 6px ${glowColor}40`,
                    } : {
                      background: "rgba(255,255,255,0.025)",
                      boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)",
                    }}
                    className={cn(
                      "w-[18px] h-[18px] mx-auto rounded-[4px] border transition-all duration-200 shrink-0",
                      isCompleted
                        ? "border-transparent scale-[0.88] hover:scale-100 hover:brightness-110"
                        : "border-white/8 hover:border-white/20 hover:bg-white/5"
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Note Modal */}
      {noteModal && (
        <NoteModal
          habitId={noteModal.habitId}
          habitName={noteModal.habitName}
          date={noteModal.date}
          onClose={() => setNoteModal(null)}
        />
      )}

      {/* Manage Habits Modal */}
      <ManageHabitsModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
      />
    </>
  );
};

export default HabitGrid;
