import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "habit-tracker-dev-secret-change-in-prod";
const JWT_EXPIRES = "30d";

export interface JwtPayload {
    userId: number;
    email: string;
}

export function signToken(userId: number, email: string): string {
    return jwt.sign({ userId, email } satisfies JwtPayload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES,
    });
}

export function verifyToken(token: string): JwtPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch {
        return null;
    }
}
