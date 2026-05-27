import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { clearAuthCookie, setAuthCookie, signAuthToken } from "../middleware/auth.js";
import { AppError } from "../middleware/error.js";
import { logActivity } from "../services/activity.service.js";
import { ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const publicUserSelect = { id: true, name: true, email: true, role: true, isActive: true, createdAt: true };

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) throw new AppError(401, "Invalid email or password");
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) throw new AppError(401, "Invalid email or password");

  setAuthCookie(res, signAuthToken(user.id));
  await logActivity({ userId: user.id, action: "LOGIN", entityType: "User", entityId: user.id });

  return ok(res, {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) {
    await logActivity({ userId: req.user.id, action: "LOGOUT", entityType: "User", entityId: req.user.id });
  }
  clearAuthCookie(res);
  return ok(res, null, "Logged out");
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user.id }, select: publicUserSelect });
  return ok(res, { user });
});
