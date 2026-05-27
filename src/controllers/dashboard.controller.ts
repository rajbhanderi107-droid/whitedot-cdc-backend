import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalInquiries,
    newLeads,
    quoteRequests,
    sampleRequests,
    calculatorSubmissions,
    pendingFollowUps,
    wonLeads,
    lostLeads,
    recentActivity,
    monthlyLeads,
  ] = await Promise.all([
    prisma.inquiry.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.quoteRequest.count(),
    prisma.sampleRequest.count(),
    prisma.calculatorSubmission.count(),
    prisma.inquiry.count({ where: { followUpDate: { lte: new Date() }, status: { in: ["NEW", "CONTACTED", "QUALIFIED"] } } }),
    prisma.inquiry.count({ where: { status: "WON" } }),
    prisma.inquiry.count({ where: { status: "LOST" } }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { user: { select: { name: true, email: true } } } }),
    prisma.inquiry.groupBy({
      by: ["status"],
      where: { createdAt: { gte: startOfMonth } },
      _count: { _all: true },
    }),
  ]);

  return ok(res, {
    cards: {
      totalInquiries,
      newLeads,
      quoteRequests,
      sampleRequests,
      calculatorSubmissions,
      pendingFollowUps,
      wonLeads,
      lostLeads,
    },
    monthlyLeadTrend: monthlyLeads.map((item: { status: string; _count: { _all: number } }) => ({
      label: item.status,
      value: item._count._all,
    })),
    recentActivity,
  });
});
