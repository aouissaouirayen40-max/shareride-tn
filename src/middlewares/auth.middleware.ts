/**
 * Authentication Middleware
 * Verifies JWT tokens on protected routes
 */

import { Elysia } from "elysia";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_change_in_production";

export interface JWTPayload {
  userId: string;
  email: string;
}

/**
 * Generates a JWT token for a user
 */
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

/**
 * Authentication plugin for Elysia
 * Adds `userId` to the context when a valid Bearer token is provided
 *
 * Usage: Add .use(authMiddleware) to protected route groups
 */
export const authMiddleware = new Elysia({ name: "auth-middleware" })
  .decorate("userId", "" as string)
  .decorate("currentUser", null as any)
  .onBeforeHandle(async (ctx) => {
    const raw =
      // Elysia normalise en général les headers en minuscules
      (ctx.headers["authorization"] as unknown) ??
      (ctx.headers["Authorization"] as unknown);

    const authorization = Array.isArray(raw) ? raw[0] : (raw as string | undefined);
    const authorizationTrimmed = authorization?.trim();

    if (!authorizationTrimmed) {
      ctx.set.status = 401;
      return {
        success: false,
        message: "Authentication required. Please provide a valid token.",
      };
    }

    // Accept "Bearer <token>" (case-insensitive), tolerate multiple spaces or missing trailing space.
    // Also accept "token only" (in case Postman is configured differently).
    const bearerMatch = authorizationTrimmed.match(/^Bearer\s*(.+)$/i);
    const looksLikeJwt = (s: string) => (s.match(/\./g) || []).length >= 2;

    const tokenRaw = bearerMatch?.[1]?.trim() ?? authorizationTrimmed;
    // Postman (ou certains proxies) peuvent injecter des retours à la ligne / espaces dans le header.
    // Un JWT ne contient pas d'espaces, donc on les enlève pour éviter des faux "Invalid token".
    const token = tokenRaw.replace(/\s+/g, "");

    if (!token || !looksLikeJwt(token)) {
      ctx.set.status = 401;
      return {
        success: false,
        message: "Authentication required. Please provide a valid token.",
      };
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

      const user = await User.findById(decoded.userId).select("_id email name");
      if (!user) {
        ctx.set.status = 401;
        return { success: false, message: "User no longer exists." };
      }

      ctx.userId = decoded.userId;
      ctx.currentUser = user;
    } catch (error: any) {
      ctx.set.status = 401;
      if (error?.name === "TokenExpiredError") {
        return { success: false, message: "Token expired. Please log in again." };
      }
      return { success: false, message: "Invalid token. Please log in again." };
    }
  });