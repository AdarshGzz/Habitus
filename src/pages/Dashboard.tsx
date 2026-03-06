import Sidebar from "@/components/Sidebar";
import MonthlyAreaChart from "@/components/MonthlyAreaChart";
import WeeklyBarChart from "@/components/WeeklyBarChart";
import KpiWidgets from "@/components/KpiWidgets";
import HabitGrid from "@/components/HabitGrid";
import AnalyticsPanel from "@/components/AnalyticsPanel";
import { useAuth } from "@/context/AuthContext";
import { useDashboard, type ViewMode } from "@/context/DashboardContext";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const Dashboard = () => {
    const { user } = useAuth();
    const { view, setView, month, year } = useDashboard();

    // Derived values for the header
    const now = new Date();
    const rawMonthName = new Date(year, month - 1).toLocaleDateString("en-US", { month: "long" });

    let headerTitle = rawMonthName;
    if (view === "years") {
        headerTitle = `${year}`;
    } else if (view === "quarters") {
        const q = Math.ceil(month / 3);
        headerTitle = `Q${q} ${year}`;
    }

    return (
        <div className="min-h-screen bg-background hero-grid relative overflow-hidden p-4 md:p-6">
            {/* Soft background glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[140px] -z-10 pointer-events-none" />

            {/* Header */}
            <div className="mb-4 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-foreground italic flex items-center gap-3">
                        {headerTitle}
                    </h1>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest font-sans mt-1">
                        {user?.name ? `${user.name}'s ` : ""}Habit Tracker
                    </p>
                </div>
                <div className="flex items-center gap-4 relative z-10">
                    <Select value={view} onValueChange={(v) => setView(v as ViewMode)}>
                        <SelectTrigger className="w-[120px] h-8 text-xs bg-card/50 glass border-white/5">
                            <SelectValue placeholder="Select View" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="month" className="text-xs">Monthly</SelectItem>
                            <SelectItem value="quarters" className="text-xs">Quarterly</SelectItem>
                            <SelectItem value="years" className="text-xs">Yearly</SelectItem>
                        </SelectContent>
                    </Select>

                    <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-glow inline-block" />
                        Live
                    </div>
                </div>
            </div>

            {/* Main Grid Layout */}
            <div className="grid grid-cols-12 gap-4 relative z-10">
                {/* Left Sidebar */}
                <div className="col-span-12 md:col-span-4 lg:col-span-2">
                    <Sidebar />
                </div>

                {/* Center Content */}
                <div className="col-span-12 md:col-span-8 lg:col-span-7 space-y-4">
                    <MonthlyAreaChart />
                    <WeeklyBarChart />
                    <KpiWidgets />
                </div>

                {/* Right Analytics */}
                <div className="col-span-12 lg:col-span-3">
                    <AnalyticsPanel />
                </div>
            </div>

            {/* Daily Habits (Full Width, Scrollable on Mobile) */}
            <div className="w-full mt-4 relative z-10 pb-10">
                <HabitGrid />
            </div>
        </div>
    );
};

export default Dashboard;
