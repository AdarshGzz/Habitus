import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics, fetchWeekly, type AnalyticsData, type WeeklyPoint } from "@/lib/api";
import { useDashboard } from "@/context/DashboardContext";

export function useAnalytics() {
    const { month, year, view } = useDashboard();

    return useQuery<AnalyticsData>({
        queryKey: ["analytics", month, year, view],
        queryFn: () => fetchAnalytics(month, year, view),
        refetchInterval: 3000,
        staleTime: 1500,
    });
}

export function useWeeklyData() {
    const { month, year } = useDashboard();

    return useQuery<WeeklyPoint[]>({
        queryKey: ["weekly", month, year],
        queryFn: () => fetchWeekly(month, year),
        refetchInterval: 3000,
        staleTime: 1500,
    });
}
