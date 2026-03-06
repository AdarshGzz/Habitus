import type { AuthUser } from "@/context/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Category {
    id: number;
    name: string;
    color: string;
    difficulty: number;
    sort_order: number;
}

export interface Habit {
    id: number;
    name: string;
    sort_order: number;
    active: boolean;
    category_id: number;
    category_name: string;
    category_color: string;
    difficulty: number;
}

export interface HabitCompletion {
    id: number;
    habit_id: number;
    completed_date: string;
    created_at: string;
}

export interface HabitNote {
    id: number;
    habit_id: number;
    note_date: string;
    content: string;
    updated_at: string;
}

export interface DailyStatPoint {
    date: string;
    completed_count: number;
}

export interface CategoryStat {
    id: number;
    name: string;
    color: string;
    difficulty: number;
    completed_count: number;
    habit_count: number;
    total_points: number;
}

export interface TopHabit {
    id: number;
    name: string;
    category_name: string;
    category_color: string;
    completed_count: number;
    completion_pct: number;
    current_streak: number;
    longest_streak: number;
}

export interface AnalyticsData {
    score: number;
    completed: number;
    possible: number;
    growth: number;
    missed_today: number;
    daily_stats: DailyStatPoint[];
    monthly_stats?: any[];
    category_stats: CategoryStat[];
    top_habits: TopHabit[];
    streaks: Record<number, { current: number; longest: number }>;
}

export interface WeeklyPoint {
    week_num: number;
    category_id: number;
    category_name: string;
    category_color: string;
    count: number;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface SendOtpResponse { message: string; }
export interface VerifyOtpResponse { token: string; user: AuthUser; }

// ─── Fetch Core ──────────────────────────────────────────────────────────────

function getToken(): string | null {
    return localStorage.getItem("habit_token");
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers as Record<string, string> | undefined),
    };

    const res = await fetch(url, { ...init, headers });

    if (res.status === 401) {
        localStorage.removeItem("habit_token");
        window.location.href = "/auth";
        throw new Error("Session expired");
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error((err as { error: string }).error || "API error");
    }

    return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const sendOtp = (email: string) =>
    apiFetch<SendOtpResponse>("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
    });

export const verifyOtp = (email: string, code: string) =>
    apiFetch<VerifyOtpResponse>("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, code }),
    });

export const fetchMe = () => apiFetch<AuthUser>("/api/auth/me");

export const updateName = (name: string) =>
    apiFetch<AuthUser>("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ name }),
    });

// ─── Habits ──────────────────────────────────────────────────────────────────

export const fetchHabits = () => apiFetch<Habit[]>("/api/habits");
export const fetchCategories = () => apiFetch<Category[]>("/api/categories");

export const addHabit = (name: string, category_id: number) =>
    apiFetch<Habit>("/api/habits", {
        method: "POST",
        body: JSON.stringify({ name, category_id }),
    });

export const updateHabit = (id: number, name?: string, category_id?: number) =>
    apiFetch<Habit>(`/api/habits/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, category_id }),
    });

export const deleteHabit = (id: number) =>
    apiFetch<{ success: boolean }>(`/api/habits/${id}`, {
        method: "DELETE",
    });

// ─── Completions ─────────────────────────────────────────────────────────────

export const fetchCompletions = (month: number, year: number, view: string) =>
    apiFetch<HabitCompletion[]>(`/api/completions?month=${month}&year=${year}&view=${view}`);

export const toggleCompletion = (habitId: number, date: string) =>
    apiFetch<{ action: "added" | "removed"; completion?: HabitCompletion }>("/api/completions", {
        method: "POST",
        body: JSON.stringify({ habit_id: habitId, date }),
    });

// ─── Notes ───────────────────────────────────────────────────────────────────

export const fetchNote = (habitId: number, date: string) =>
    apiFetch<HabitNote | null>(`/api/notes?habitId=${habitId}&date=${date}`);

export const saveNote = (habitId: number, date: string, content: string) =>
    apiFetch<HabitNote>("/api/notes", {
        method: "POST",
        body: JSON.stringify({ habit_id: habitId, date, content }),
    });

// ─── Analytics ───────────────────────────────────────────────────────────────

export const fetchAnalytics = (month: number, year: number, view: string) =>
    apiFetch<AnalyticsData>(`/api/analytics?month=${month}&year=${year}&view=${view}`);

export const fetchWeekly = (month: number, year: number) =>
    apiFetch<WeeklyPoint[]>(`/api/weekly?month=${month}&year=${year}`);

export const fetchMonthNotes = (month: number, year: number) =>
    apiFetch<any[]>(`/api/notes/month?month=${month}&year=${year}`);
