import type { NextFunction, Request, Response } from "express";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { ZodError } from "zod";
import { isProduction } from "../config/env.js";
import { fail } from "../utils/apiResponse.js";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

export function notFound(req: Request, res: Response) {
  return fail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return fail(res, error.statusCode, error.message);
  }

  if (error instanceof ZodError) {
    return fail(res, 400, "Validation failed", error.flatten());
  }

  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === "P2025") return fail(res, 404, "Record not found");
    if (error.code === "P2002") return fail(res, 409, "Unique field already exists");
  }

  const message = isProduction ? "Internal server error" : error instanceof Error ? error.message : "Unknown error";
  const details = isProduction ? undefined : error;
  return fail(res, 500, message, details);
}
