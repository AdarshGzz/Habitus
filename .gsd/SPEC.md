# SPEC.md — Pastel Habit Tracker Full-Stack Dashboard

**Status: FINALIZED**

---

## Project Overview

Transform the existing static-data React frontend into a fully real-time, full-stack habit tracking dashboard backed by NeonDB (PostgreSQL) with live sync via SSE (Server-Sent Events) or polling.

---

## Functional Requirements

### 1. Database (NeonDB/PostgreSQL)
- Tables: `habits`, `habit_completions`, `habit_notes`, `categories`
- Real-time updates via polling every 3 seconds (NeonDB does not support websockets natively; polling with TanStack Query `refetchInterval`)

### 2. Top Navigation / View Switcher
- Toggle between: **Quarters**, **Years**, **Filtered**
- State drives the date range for all data queries
- User profile card (username, workspace label)

### 3. Left Sidebar
- **Daily Habits Legend**: Category list with color dots; clicking a category filters all charts
- **Top 10 Habits**: Dynamically sorted by completion % from DB; clickable to navigate to detail view

### 4. Central Analytics
- **Line/Area Chart**: Real daily completion % trend from DB
- **Grouped Bar Chart**: Weekly breakdown per category, computed from DB
- **KPI Gauges**: Budget (missed habit "tax"), Savings, Growth %, Missed count, Penalty — all computed

### 5. Daily Habits Heatmap Grid
- Rows = Habits; Columns = Days 1–31
- **Single click**: Toggle completion in DB (optimistic update)
- **Right click**: Open note modal (persisted to DB)
- Color mapping by week/category from DB

### 6. Right Sidebar (Analytics Panel)
- **Progress Ring**: Live habit score (completed/total) from DB
- **Horizontal Bar Chart**: Category points breakdown
- **Category Table**: Frequency, points (Difficulty × Frequency)
- Clicking a category re-orders the heatmap grid

### 7. Real-time
- All data fetched via TanStack Query with `refetchInterval: 3000`
- Optimistic updates on toggle for instant feel
- Toast notifications on save errors

---

## Technical Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript |
| Styling | Tailwind CSS, existing color tokens |
| UI Components | Radix UI / shadcn/ui already installed |
| Charts | Recharts (already installed) |
| State/Data | TanStack Query v5 |
| Backend | NeonDB (PostgreSQL via `@neondatabase/serverless`) |
| API Layer | Hono.js or plain Vite API proxy → Neon HTTP driver |
| Real-time | TanStack Query polling (3s interval) |

---

## Out of Scope (v1)
- User authentication (single-user mode)
- Mobile push notifications
- File export (CSV/PDF)
