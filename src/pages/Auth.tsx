import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { sendOtp, verifyOtp } from "@/lib/api";
import { toast } from "sonner";
import type { AuthUser } from "@/context/AuthContext";

type Step = "email" | "otp";

const Auth = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [step, setStep] = useState<Step>("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    // ── Step 1: Send OTP ──
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !email.includes("@")) {
            toast.error("Please enter a valid email");
            return;
        }
        setIsLoading(true);
        try {
            await sendOtp(email.trim().toLowerCase());
            setSent(true);
            setStep("otp");
            toast.success("Check your inbox for the code!");
            setTimeout(() => otpRefs.current[0]?.focus(), 200);
        } catch (err) {
            toast.error((err as Error).message || "Failed to send code");
        } finally {
            setIsLoading(false);
        }
    };

    // ── Step 2: Verify OTP ──
    const handleVerify = async () => {
        const code = otp.join("");
        if (code.length !== 6) {
            toast.error("Enter all 6 digits");
            return;
        }
        setIsLoading(true);
        try {
            const { token, user } = await verifyOtp(email, code);
            login(token, user as AuthUser);
            toast.success(`Welcome, ${(user as AuthUser).name || "there"}! 🎉`);
            navigate("/dashboard");
        } catch (err) {
            toast.error((err as Error).message || "Invalid code. Try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Handle OTP digit input with auto-advance
    const handleOtpChange = (idx: number, val: string) => {
        const digit = val.replace(/\D/g, "").slice(-1);
        const next = [...otp];
        next[idx] = digit;
        setOtp(next);
        if (digit && idx < 5) {
            otpRefs.current[idx + 1]?.focus();
        }
        if (next.every((d) => d !== "")) {
            // Auto-submit when all 6 filled
            setTimeout(() => handleVerify(), 100);
        }
    };

    const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
        if (e.key === "Backspace" && !otp[idx] && idx > 0) {
            otpRefs.current[idx - 1]?.focus();
        }
    };

    return (
        <div className="min-h-screen bg-background hero-grid flex items-center justify-center px-4">
            {/* Ambient glow */}
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none opacity-10 animate-glow"
                style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)" }} />

            <div className="relative z-10 w-full max-w-md animate-slide-up">
                {/* Logo */}
                <div className="text-center mb-8">
                    <button
                        onClick={() => navigate("/")}
                        className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
                    >
                        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-base glow-purple">
                            H
                        </div>
                        <span className="font-serif text-xl font-bold">Habitus</span>
                    </button>
                </div>

                {/* Card */}
                <div className="glass rounded-2xl p-8 border border-white/8">
                    {step === "email" ? (
                        <>
                            <h2 className="text-2xl font-serif font-bold mb-2 text-center">Welcome back</h2>
                            <p className="text-sm text-muted-foreground text-center mb-8">
                                Enter your email to receive a sign-in code
                            </p>
                            <form onSubmit={handleSendOtp} className="space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-widest block mb-2">
                                        Email address
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full px-4 py-3 rounded-xl bg-secondary border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed glow-purple"
                                    style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                            Sending code…
                                        </span>
                                    ) : (
                                        "Send Sign-in Code →"
                                    )}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            <h2 className="text-2xl font-serif font-bold mb-2 text-center">Check your inbox</h2>
                            <p className="text-sm text-muted-foreground text-center mb-2">
                                We sent a 6-digit code to
                            </p>
                            <p className="text-sm font-medium text-primary text-center mb-8">{email}</p>

                            {/* OTP boxes */}
                            <div className="flex gap-3 justify-center mb-6">
                                {otp.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        ref={(el) => { otpRefs.current[idx] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                        className="w-12 h-14 text-center text-xl font-bold rounded-xl bg-secondary border border-border text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                        style={{ caretColor: "transparent" }}
                                    />
                                ))}
                            </div>

                            <button
                                onClick={handleVerify}
                                disabled={isLoading || otp.join("").length !== 6}
                                className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed glow-purple mb-4"
                                style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                        Verifying…
                                    </span>
                                ) : (
                                    "Verify & Enter Dashboard →"
                                )}
                            </button>

                            <button
                                onClick={() => setStep("email")}
                                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                ← Use a different email
                            </button>

                            {/* Resend */}
                            <p className="text-center text-xs text-muted-foreground mt-4">
                                Didn't receive it?{" "}
                                <button
                                    onClick={handleSendOtp}
                                    disabled={isLoading}
                                    className="text-primary hover:underline"
                                >
                                    Resend code
                                </button>
                            </p>
                        </>
                    )}
                </div>

                <p className="text-center text-xs text-muted-foreground mt-6">
                    No password. No friction. Just your email.
                </p>
            </div>
        </div>
    );
};

export default Auth;
