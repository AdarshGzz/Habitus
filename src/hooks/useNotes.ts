import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchNote, saveNote, fetchMonthNotes, type HabitNote } from "@/lib/api";
import { useDashboard } from "@/context/DashboardContext";
import { toast } from "sonner";

export function useNote(habitId: number | null, date: string | null) {
    return useQuery<HabitNote | null>({
        queryKey: ["note", habitId, date],
        queryFn: () => (habitId && date ? fetchNote(habitId, date) : Promise.resolve(null)),
        enabled: !!habitId && !!date,
        staleTime: 10000,
    });
}

export function useSaveNote() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            habitId,
            date,
            content,
        }: {
            habitId: number;
            date: string;
            content: string;
        }) => saveNote(habitId, date, content),

        onSuccess: (_data, { habitId, date }) => {
            queryClient.invalidateQueries({ queryKey: ["note", habitId, date] });
            toast.success("Note saved");
        },

        onError: () => {
            toast.error("Failed to save note");
        },
    });
}

export function useMonthNotes() {
    const { month, year } = useDashboard();

    return useQuery({
        queryKey: ["notes", "month", month, year],
        queryFn: () => fetchMonthNotes(month, year),
        staleTime: 10000,
    });
}
