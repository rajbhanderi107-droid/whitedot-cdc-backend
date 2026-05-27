import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env, isProduction } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import type { Role } from "../types.js";
import { fail } from "../utils/apiResponse.js";

const cookieName = "whitedot_admin_token";

export function signAuthToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "8h" });
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    domain: env.COOKIE_DOMAIN || undefined,
    maxAge: 8 * 60 * 60 * 1000,
    path: "/",
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    domain: env.COOKIE_DOMAIN || undefined,
    path: "/",
  });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[cookieName];
  if (!token) return fail(res, 401, "Authentication required");

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const userId = typeof payload === "object" && "sub" in payload ? String(payload.sub) : "";
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) return fail(res, 401, "Account is inactive or unavailable");
    req.user = user;
    next();
  } catch {
    return fail(res, 401, "Invalid or expired session");
  }
}

export function requireRole(roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return fail(res, 401, "Authentication required");
    if (!roles.includes(req.user.role)) return fail(res, 403, "You do not have permission for this action");
    next();
  };
}
