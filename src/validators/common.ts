import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[+()0-9\-\s]{7,20}$/, "Use a valid phone number")
  .optional()
  .or(z.literal(""));

export const idParamSchema = z.object({ id: z.string().min(1) });

export const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(60).optional(),
});

export const optionalDate = z
  .string()
  .datetime()
  .optional()
  .or(z.literal("").transform(() => undefined));

export const optionalUrl = z.string().trim().url().optional().or(z.literal(""));
