import { useState } from "react";
import { LogOut, Sun, Moon, FileText } from "lucide-react";
import { useAuthWithRedirect } from "@/context/AuthContext";
import { useDashboard, type ViewMode } from "@/context/DashboardContext";
import { useCategories } from "@/hooks/useHabits";
import { useAnalytics } from "@/hooks/useAnalytics";
import { cn } from "@/lib/utils";
import { resolveColor } from "@/lib/colors";
import { NotesArchiveModal } from "./NotesArchiveModal";

const Sidebar = () => {
  const { view, setView, selectedCategoryId, setSelectedCategoryId, theme, toggleTheme } = useDashboard();
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const { user, logoutAndRedirect } = useAuthWithRedirect();
  const { data: categories = [] } = useCategories();
  const { data: analytics } = useAnalytics();

  const topHabits = analytics?.top_habits ?? [];

  const views: { label: string; value: ViewMode }[] = [
    { label: "Month", value: "month" },
    { label: "Quarters", value: "quarters" },
    { label: "Years", value: "years" },
  ];

  // User initials for avatar
  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="space-y-4">
      {/* Profile + View Switcher */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1 flex-wrap">
            {views.map((v) => (
              <button
                key={v.value}
                onClick={() => setView(v.value)}
                className={cn(
                  "px-3 py-1 text-[10px] font-semibold rounded-md transition-colors",
                  view === v.value
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* User card */}
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ background: user?.avatar_color || "#7c3aed", boxShadow: `0 0 12px ${user?.avatar_color || "#7c3aed"}60` }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">
              {user?.name || "Anonymous"}
            </p>
            <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logoutAndRedirect}
          className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-destructive transition-colors w-full"
        >
          <LogOut className="w-3 h-3" />
          Sign out
        </button>
      </div>

      {/* Utilities */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <button
          onClick={() => setIsNotesOpen(true)}
          className="flex items-center justify-between w-full group"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold text-foreground">Notes Archive</span>
          </div>
          <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors">View →</span>
        </button>
      </div>

      {/* Category Legend */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Categories
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-2">
          <button
            onClick={() => setSelectedCategoryId(null)}
            className={cn(
              "flex items-center gap-2 w-full text-left rounded-md px-1 py-0.5 transition-colors",
              selectedCategoryId === null ? "bg-muted" : "hover:bg-muted/40"
            )}
          >
            <div className="w-2.5 h-2.5 rounded-sm bg-muted-foreground/30" />
            <span className="text-[10px] text-foreground">All</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(selectedCategoryId === cat.id ? null : cat.id)}
              className={cn(
                "flex items-center gap-2 w-full text-left rounded-md px-1 py-0.5 transition-colors",
                selectedCategoryId === cat.id ? "bg-muted" : "hover:bg-muted/40"
              )}
            >
              <div
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: resolveColor(cat.color) }}
              />
              <span className="text-[10px] text-foreground truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Top 10 Habits */}
      <div className="bg-card/50 glass rounded-xl p-4 shadow-sm border border-white/5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground mb-3">
          Top Habits
        </h3>
        <div className="space-y-[6px]">
          <div className="flex items-center text-[9px] text-muted-foreground font-medium mb-1">
            <span className="w-4">#</span>
            <span className="flex-1">Habit</span>
            <span className="w-10 text-right">%</span>
          </div>
          {topHabits.length === 0 && (
            <p className="text-[9px] text-muted-foreground italic">No data yet</p>
          )}
          {topHabits.map((habit, i) => (
            <div key={habit.id} className="flex items-center gap-1">
              <span className="text-[9px] text-muted-foreground w-4">{i + 1}</span>
              <p className="text-[9px] text-foreground truncate flex-1">{habit.name}</p>
              <span className="text-[9px] text-muted-foreground w-10 text-right">
                {habit.completion_pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
      <NotesArchiveModal isOpen={isNotesOpen} onClose={() => setIsNotesOpen(false)} />
    </div>
  );
};

export default Sidebar;
