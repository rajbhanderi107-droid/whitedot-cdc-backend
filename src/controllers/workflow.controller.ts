import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middleware/error.js";
import { logActivity } from "../services/activity.service.js";
import { created, ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const paramId = (req: Request, name = "id") => {
  const id = req.params[name];
  if (!id || Array.isArray(id)) throw new AppError(400, "Invalid record id");
  return id;
};

export const addInquiryNote = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  const id = paramId(req);
  const note = await prisma.adminNote.create({
    data: { content: req.body.content, inquiryId: id, createdById: req.user.id },
  });
  await logActivity({ userId: req.user.id, action: "ADD_NOTE", entityType: "Inquiry", entityId: id });
  return created(res, note);
});

export const updateInquiryStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req);
  const inquiry = await prisma.inquiry.update({ where: { id }, data: { status: req.body.status } });
  await logActivity({ userId: req.user?.id, action: "STATUS_CHANGE", entityType: "Inquiry", entityId: id, metadata: { status: req.body.status } });
  return ok(res, inquiry, "Status updated");
});

export const assignInquiry = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req);
  const inquiry = await prisma.inquiry.update({ where: { id }, data: { assignedToId: req.body.assignedToId } });
  await logActivity({ userId: req.user?.id, action: "ASSIGN", entityType: "Inquiry", entityId: id, metadata: { assignedToId: req.body.assignedToId } });
  return ok(res, inquiry, "Assigned");
});

export const convertCalculatorToLead = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req);
  const submission = await prisma.calculatorSubmission.findUniqueOrThrow({ where: { id } });
  const inquiry = await prisma.inquiry.create({
    data: {
      name: submission.contactPerson,
      email: submission.email,
      phone: submission.phone,
      companyName: submission.companyName,
      inquiryType: "Calculator submission",
      message: `Calculator result for ${submission.plasticType}: ${submission.limexReplacementPercentage}% LIMEX replacement target.`,
      sourcePage: "calculator",
      companyId: submission.companyId,
      priority: "HIGH",
    },
  });
  await prisma.calculatorSubmission.update({ where: { id }, data: { convertedToLead: true } });
  await logActivity({ userId: req.user?.id, action: "CONVERT_TO_LEAD", entityType: "CalculatorSubmission", entityId: id, metadata: { inquiryId: inquiry.id } });
  return created(res, inquiry, "Converted to lead");
});

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, updatedAt: true },
  });
  return ok(res, { items: users });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await prisma.user.create({
    data: { ...req.body, password: undefined, passwordHash },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  });
  await logActivity({ userId: req.user?.id, action: "CREATE_USER", entityType: "User", entityId: user.id });
  return created(res, user);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const id = paramId(req);
  const data = { ...req.body };
  if (data.password) {
    data.passwordHash = await bcrypt.hash(data.password, 12);
    delete data.password;
  }
  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, isActive: true, updatedAt: true },
  });
  await logActivity({ userId: req.user?.id, action: "UPDATE_USER", entityType: "User", entityId: user.id });
  return ok(res, user, "User updated");
});

export const getActivityLog = asyncHandler(async (_req: Request, res: Response) => {
  const items = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });
  return ok(res, { items });
});

export const patchWebsiteSetting = asyncHandler(async (req: Request, res: Response) => {
  const key = req.params.key;
  if (!key || Array.isArray(key)) throw new AppError(400, "Invalid setting key");
  const setting = await prisma.websiteSetting.upsert({
    where: { key },
    create: { key, value: req.body.value, type: req.body.type, updatedById: req.user?.id },
    update: { value: req.body.value, type: req.body.type, updatedById: req.user?.id },
  });
  await logActivity({ userId: req.user?.id, action: "UPDATE_SETTING", entityType: "WebsiteSetting", entityId: setting.id, metadata: { key } });
  return ok(res, setting, "Setting updated");
});
