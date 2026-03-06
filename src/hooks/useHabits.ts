import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchHabits, fetchCategories, addHabit, updateHabit, deleteHabit, type Habit, type Category } from "@/lib/api";

export function useHabits() {
    return useQuery<Habit[]>({
        queryKey: ["habits"],
        queryFn: fetchHabits,
        refetchInterval: 5000,
        staleTime: 2000,
    });
}

export function useCategories() {
    return useQuery<Category[]>({
        queryKey: ["categories"],
        queryFn: fetchCategories,
        refetchInterval: 10000,
        staleTime: 5000,
    });
}

export function useAddHabit() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ name, category_id }: { name: string; category_id: number }) =>
            addHabit(name, category_id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["habits"] });
            queryClient.invalidateQueries({ queryKey: ["analytics"] });
            queryClient.invalidateQueries({ queryKey: ["weekly"] });
        },
    });
}

export function useUpdateHabit() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, name, category_id }: { id: number; name?: string; category_id?: number }) =>
            updateHabit(id, name, category_id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["habits"] });
            queryClient.invalidateQueries({ queryKey: ["analytics"] });
            queryClient.invalidateQueries({ queryKey: ["weekly"] });
        },
    });
}

export function useDeleteHabit() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => deleteHabit(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["habits"] });
            queryClient.invalidateQueries({ queryKey: ["analytics"] });
            queryClient.invalidateQueries({ queryKey: ["weekly"] });
            queryClient.invalidateQueries({ queryKey: ["completions"] });
        },
    });
}
