import React, { createContext, useContext, useState, useMemo, useCallback } from "react";

export type ViewMode = "month" | "quarters" | "years";

interface DashboardState {
    view: ViewMode;
    setView: (v: ViewMode) => void;
    selectedCategoryId: number | null;
    setSelectedCategoryId: (id: number | null) => void;
    highlightedHabitId: number | null;
    setHighlightedHabitId: (id: number | null) => void;
    month: number;
    year: number;
    theme: "dark" | "light";
    toggleTheme: () => void;
}

const DashboardContext = createContext<DashboardState | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
    const now = new Date();
    const [view, setView] = useState<ViewMode>("month");
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [highlightedHabitId, setHighlightedHabitId] = useState<number | null>(null);
    const [month] = useState(now.getMonth() + 1);
    const [year] = useState(now.getFullYear());
    const [theme, setTheme] = useState<"dark" | "light">(() => {
        const saved = localStorage.getItem("habitus-theme");
        return (saved as "dark" | "light") || "dark";
    });

    const toggleTheme = useCallback(() => {
        setTheme((prev) => {
            const next = prev === "dark" ? "light" : "dark";
            localStorage.setItem("habitus-theme", next);
            return next;
        });
    }, []);

    React.useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove("light", "dark");
        root.classList.add(theme);
    }, [theme]);

    const value = useMemo(
        () => ({
            view,
            setView,
            selectedCategoryId,
            setSelectedCategoryId,
            highlightedHabitId,
            setHighlightedHabitId,
            month,
            year,
            theme,
            toggleTheme,
        }),
        [view, selectedCategoryId, highlightedHabitId, month, year, theme, toggleTheme]
    );

    return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
    const ctx = useContext(DashboardContext);
    if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
    return ctx;
}
