/** Shared pastel hex colors for all dashboard components */
export const CATEGORY_HEX_MAP: Record<string, string> = {
    "bg-chart-blue": "#AEC6CF",
    "bg-chart-mint": "#B2E2D2",
    "bg-pale-mint": "#B2E2D2",
    "bg-dusty-rose": "#FFB7B2",
    "bg-soft-amber": "#FFDAC1",
    "bg-lavender": "#D4C5F9",
    "bg-chart-green": "#C1E1C1",
    "bg-chart-yellow": "#FDFD96",
    "bg-chart-pink": "#FFB6C1",
};

/** Resolves a Tailwind color class to a hex string, with fallback */
export function resolveColor(colorClass: string, fallback = "#AEC6CF"): string {
    return CATEGORY_HEX_MAP[colorClass] ?? fallback;
}
