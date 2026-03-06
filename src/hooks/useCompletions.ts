import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchCompletions, toggleCompletion, type HabitCompletion } from "@/lib/api";
import { useDashboard } from "@/context/DashboardContext";
import { toast } from "sonner";

export function useCompletions() {
    const { month, year, view } = useDashboard();

    return useQuery<HabitCompletion[]>({
        queryKey: ["completions", month, year, view],
        queryFn: () => fetchCompletions(month, year, view),
        refetchInterval: 3000,
        staleTime: 1000,
    });
}

export function useToggleCompletion() {
    const queryClient = useQueryClient();
    const { month, year, view } = useDashboard();
    const queryKey = ["completions", month, year, view];

    return useMutation({
        mutationFn: ({ habitId, date }: { habitId: number; date: string }) =>
            toggleCompletion(habitId, date),

        // Optimistic update
        onMutate: async ({ habitId, date }) => {
            await queryClient.cancelQueries({ queryKey });
            const previous = queryClient.getQueryData<HabitCompletion[]>(queryKey);

            queryClient.setQueryData<HabitCompletion[]>(queryKey, (old = []) => {
                const exists = old.some(
                    (c) => c.habit_id === habitId && c.completed_date === date
                );
                if (exists) {
                    return old.filter(
                        (c) => !(c.habit_id === habitId && c.completed_date === date)
                    );
                }
                return [
                    ...old,
                    {
                        id: Date.now(),
                        habit_id: habitId,
                        completed_date: date,
                        created_at: new Date().toISOString(),
                    },
                ];
            });

            return { previous };
        },

        onError: (_err, _vars, context) => {
            queryClient.setQueryData(queryKey, context?.previous);
            toast.error("Failed to save — please try again");
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey });
            queryClient.invalidateQueries({ queryKey: ["analytics"] });
        },
    });
}

/** Returns a Set of "habitId|YYYY-MM-DD" strings for O(1) lookups */
export function useCompletionSet() {
    const { data = [] } = useCompletions();
    const set = new Set<string>();
    for (const c of data) {
        set.add(`${c.habit_id}|${c.completed_date}`);
    }
    return set;
}
