import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Floating dot for the hero background grid
function Dot({ x, y, delay, color }: { x: number; y: number; delay: number; color: string }) {
    return (
        <div
            className="absolute w-1.5 h-1.5 rounded-full animate-glow"
            style={{
                left: `${x}%`,
                top: `${y}%`,
                background: color,
                animationDelay: `${delay}ms`,
                boxShadow: `0 0 6px ${color}`,
            }}
        />
    );
}

const DOTS = [
    { x: 15, y: 20, delay: 0, color: "#AEC6CF" },
    { x: 25, y: 60, delay: 300, color: "#a78bfa" },
    { x: 35, y: 35, delay: 700, color: "#34d399" },
    { x: 50, y: 75, delay: 200, color: "#FFB7B2" },
    { x: 65, y: 25, delay: 500, color: "#FFDAC1" },
    { x: 72, y: 65, delay: 900, color: "#a78bfa" },
    { x: 82, y: 40, delay: 100, color: "#AEC6CF" },
    { x: 88, y: 80, delay: 600, color: "#34d399" },
    { x: 10, y: 85, delay: 400, color: "#FFB7B2" },
    { x: 42, y: 15, delay: 800, color: "#FFDAC1" },
];

const FEATURES = [
    {
        icon: "◉",
        title: "Visual Heatmap",
        desc: "See every day at a glance. 31 days, color-coded by category and completion.",
        color: "#a78bfa",
    },
    {
        icon: "⚡",
        title: "Real-time Sync",
        desc: "Every check-in syncs to the cloud instantly. Same data on any device.",
        color: "#34d399",
    },
    {
        icon: "◈",
        title: "Smart Analytics",
        desc: "Momentum charts, KPI rings, and category breakdowns — all auto-computed.",
        color: "#60a5fa",
    },
];

const Landing = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-background text-foreground overflow-hidden hero-grid">
            {/* Ambient glow orbs */}
            <div className="fixed top-[-200px] left-[10%] w-[600px] h-[600px] rounded-full opacity-10 animate-glow pointer-events-none"
                style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)" }} />
            <div className="fixed bottom-[-200px] right-[5%] w-[500px] h-[500px] rounded-full opacity-10 animate-glow pointer-events-none"
                style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)", animationDelay: "1s" }} />

            {/* Floating dots */}
            <div className="fixed inset-0 pointer-events-none">
                {DOTS.map((d, i) => <Dot key={i} {...d} />)}
            </div>

            {/* ── Navbar ── */}
            <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm glow-purple">
                        H
                    </div>
                    <span className="font-serif font-bold text-lg text-foreground">Habitus</span>
                </div>
                <button
                    onClick={() => navigate(user ? "/dashboard" : "/auth")}
                    className="px-5 py-2 text-sm font-medium text-foreground/80 hover:text-foreground border border-border rounded-lg hover:border-primary/50 transition-all"
                >
                    {user ? "Dashboard →" : "Sign in"}
                </button>
            </nav>

            {/* ── Hero ── */}
            <section className="relative z-10 text-center px-6 pt-20 pb-16 max-w-4xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-8 animate-slide-up">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-glow" />
                    Real-time habit tracking — powered by NeonDB
                </div>

                <h1 className="text-6xl md:text-7xl font-serif font-bold leading-tight mb-6 animate-slide-up animation-delay-100">
                    Build habits that{" "}
                    <span className="text-gradient italic">actually stick</span>
                </h1>

                <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 animate-slide-up animation-delay-200">
                    Track every day. Visualize your momentum. Build streaks that compound into
                    the life you want.
                </p>

                <div className="flex items-center justify-center gap-4 animate-slide-up animation-delay-300">
                    <button
                        onClick={() => navigate("/auth")}
                        className="px-8 py-4 rounded-xl font-semibold text-white text-base transition-all hover:scale-105 active:scale-95 glow-purple"
                        style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
                    >
                        Get Started — it's free →
                    </button>
                </div>
                <p className="text-xs text-muted-foreground mt-4 animate-slide-up animation-delay-500">
                    No password. Sign in with email + OTP in seconds.
                </p>
            </section>

            {/* ── Feature Cards ── */}
            <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {FEATURES.map((f) => (
                        <div
                            key={f.title}
                            className="glass rounded-2xl p-6 hover:border-primary/20 transition-all group hover:-translate-y-1"
                        >
                            <div
                                className="text-3xl mb-4 transition-transform group-hover:scale-110"
                                style={{ color: f.color, filter: `drop-shadow(0 0 8px ${f.color})` }}
                            >
                                {f.icon}
                            </div>
                            <h3 className="text-base font-semibold text-foreground mb-2">{f.title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Dashboard Preview Strip ── */}
            <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
                <div className="glass rounded-2xl p-6 border border-primary/10">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                            Your dashboard preview
                        </h3>
                        <span className="text-xs text-primary animate-glow">● LIVE</span>
                    </div>
                    {/* Mini habit grid demo */}
                    <div className="overflow-hidden">
                        <div className="flex gap-1 flex-wrap">
                            {Array.from({ length: 5 }).map((_, row) =>
                                Array.from({ length: 31 }).map((_, col) => {
                                    const colors = ["#AEC6CF", "#a78bfa", "#34d399", "#FFB7B2", "#FFDAC1"];
                                    const filled = Math.random() > 0.45;
                                    return (
                                        <div
                                            key={`${row}-${col}`}
                                            className="w-3 h-3 rounded-[3px]"
                                            style={{
                                                background: filled ? colors[row] : "rgba(255,255,255,0.04)",
                                                boxShadow: filled ? `0 0 4px ${colors[row]}60` : "none",
                                            }}
                                        />
                                    );
                                })
                            )}
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-3 italic">
                        5 habit categories × 31 days — your actual data after sign-in
                    </p>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="relative z-10 border-t border-border px-8 py-6 text-center">
                <p className="text-xs text-muted-foreground">
                    © 2026 Habitus · Built with NeonDB, React, and lots of ☕
                </p>
            </footer>
        </div>
    );
};

export default Landing;
