import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
} from "react";
import { useNavigate } from "react-router-dom";

export interface AuthUser {
    id: number;
    email: string;
    name: string;
    avatar_color: string;
}

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isLoading: boolean;
    login: (token: string, user: AuthUser) => void;
    logout: () => void;
    updateUser: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthState | null>(null);

const TOKEN_KEY = "habit_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
    const [isLoading, setIsLoading] = useState(true);

    // Validate stored token on mount
    useEffect(() => {
        const stored = localStorage.getItem(TOKEN_KEY);
        if (!stored) {
            setIsLoading(false);
            return;
        }
        fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${stored}` },
        })
            .then((r) => (r.ok ? r.json() : null))
            .then((u) => {
                if (u) {
                    setUser(u as AuthUser);
                    setToken(stored);
                } else {
                    localStorage.removeItem(TOKEN_KEY);
                    setToken(null);
                }
            })
            .catch(() => {
                localStorage.removeItem(TOKEN_KEY);
                setToken(null);
            })
            .finally(() => setIsLoading(false));
    }, []);

    const login = useCallback((newToken: string, newUser: AuthUser) => {
        localStorage.setItem(TOKEN_KEY, newToken);
        setToken(newToken);
        setUser(newUser);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
    }, []);

    const updateUser = useCallback((updates: Partial<AuthUser>) => {
        setUser((u) => (u ? { ...u, ...updates } : u));
    }, []);

    const value = useMemo(
        () => ({ user, token, isLoading, login, logout, updateUser }),
        [user, token, isLoading, login, logout, updateUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}

// Hook for components that need to redirect on logout
export function useAuthWithRedirect() {
    const auth = useAuth();
    const navigate = useNavigate();

    const logoutAndRedirect = useCallback(() => {
        auth.logout();
        navigate("/");
    }, [auth, navigate]);

    return { ...auth, logoutAndRedirect };
}
