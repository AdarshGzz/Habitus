import Sidebar from "@/components/Sidebar";
import MonthlyAreaChart from "@/components/MonthlyAreaChart";
import WeeklyBarChart from "@/components/WeeklyBarChart";
import KpiWidgets from "@/components/KpiWidgets";
import HabitGrid from "@/components/HabitGrid";
import AnalyticsPanel from "@/components/AnalyticsPanel";

const Index = () => {
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-serif font-bold text-foreground italic">
          {new Date().toLocaleDateString("en-US", { month: "long" })}
        </h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-sans">
          Habit Tracker
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left Sidebar */}
        <div className="col-span-12 lg:col-span-2">
          <Sidebar />
        </div>

        {/* Center Content */}
        <div className="col-span-12 lg:col-span-7 space-y-4">
          {/* Area Chart */}
          <MonthlyAreaChart />

          {/* Weekly Bar Chart */}
          <WeeklyBarChart />

          {/* KPI Widgets */}
          <KpiWidgets />

          {/* Habit Grid */}
          <HabitGrid />
        </div>

        {/* Right Analytics */}
        <div className="col-span-12 lg:col-span-3">
          <AnalyticsPanel />
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-4 text-center">
        <p className="text-[10px] text-muted-foreground italic">
          Please point on 1 Studies + how pretty! ✏️
        </p>
      </div>
    </div>
  );
};

export default Index;
