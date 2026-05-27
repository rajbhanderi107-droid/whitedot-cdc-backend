import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { created } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitizeObject } from "../utils/sanitize.js";

export const createPublicInquiry = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.inquiry.create({ data: sanitizeObject(req.body) });
  return created(res, { id: item.id }, "Inquiry received");
});

export const createPublicQuoteRequest = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.quoteRequest.create({ data: sanitizeObject(req.body) });
  return created(res, { id: item.id }, "Quote request received");
});

export const createPublicSampleRequest = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.sampleRequest.create({ data: sanitizeObject(req.body) });
  return created(res, { id: item.id }, "Sample request received");
});

export const createPublicCalculatorSubmission = asyncHandler(async (req: Request, res: Response) => {
  const item = await prisma.calculatorSubmission.create({ data: sanitizeObject(req.body) });
  return created(res, { id: item.id }, "Calculator submission saved");
});
