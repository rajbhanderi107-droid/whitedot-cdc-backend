import { z } from "zod";
import { phoneSchema } from "./common.js";

const text = (max = 255) => z.string().trim().min(1).max(max);
const optionalText = (max = 255) => z.string().trim().max(max).optional().or(z.literal(""));

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});

export const inquirySchema = z.object({
  name: text(120),
  email: z.string().trim().toLowerCase().email(),
  phone: phoneSchema,
  companyName: optionalText(180),
  designation: optionalText(120),
  city: optionalText(100),
  country: optionalText(100),
  industry: optionalText(120),
  inquiryType: text(80),
  message: text(2500),
  sourcePage: optionalText(180),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "WON", "LOST", "ARCHIVED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  assignedToId: optionalText(80),
  followUpDate: z.coerce.date().optional(),
  internalNotes: optionalText(3000),
  companyId: optionalText(80),
});

export const quoteRequestSchema = z.object({
  companyId: optionalText(80),
  contactPerson: text(120),
  email: z.string().trim().toLowerCase().email(),
  phone: phoneSchema,
  productCategory: text(120),
  currentMaterial: optionalText(160),
  currentPlasticGrade: optionalText(120),
  monthlyQuantity: z.coerce.number().positive().optional(),
  targetApplication: optionalText(500),
  strengthRequirement: optionalText(500),
  foodContactRequired: z.coerce.boolean().optional(),
  colorRequirement: optionalText(160),
  sustainabilityGoal: optionalText(500),
  expectedPriceRange: optionalText(160),
  message: optionalText(2500),
  status: z.enum(["NEW", "REVIEWING", "APPROVED", "REJECTED", "SENT", "DELIVERED", "CLOSED", "ARCHIVED"]).optional(),
});

export const sampleRequestSchema = z.object({
  companyId: optionalText(80),
  contactPerson: text(120),
  email: z.string().trim().toLowerCase().email(),
  phone: phoneSchema,
  requestedMaterialType: text(160),
  application: text(500),
  quantity: z.coerce.number().positive().optional(),
  deliveryAddress: optionalText(1000),
  courierTracking: optionalText(160),
  status: z.enum(["NEW", "REVIEWING", "APPROVED", "REJECTED", "SENT", "DELIVERED", "CLOSED", "ARCHIVED"]).optional(),
  remarks: optionalText(2000),
});

export const calculatorSubmissionSchema = z.object({
  companyName: optionalText(180),
  contactPerson: text(120),
  email: z.string().trim().toLowerCase().email(),
  phone: phoneSchema,
  plasticType: text(120),
  currentGrade: optionalText(120),
  currentQuantity: z.coerce.number().positive(),
  limexReplacementPercentage: z.coerce.number().min(0).max(100),
  estimatedCostSaving: z.coerce.number().optional(),
  estimatedPlasticReduction: z.coerce.number().optional(),
  estimatedCo2Impact: z.coerce.number().optional(),
  assumptionsUsed: z.record(z.string(), z.unknown()).optional(),
  companyId: optionalText(80),
});

export const companySchema = z.object({
  companyName: text(180),
  industry: optionalText(120),
  contactPerson: optionalText(120),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  phone: phoneSchema,
  website: z.string().trim().url().optional().or(z.literal("")),
  city: optionalText(100),
  state: optionalText(100),
  country: optionalText(100),
  address: optionalText(1000),
  gstNumber: optionalText(40),
  status: z.enum(["PROSPECT", "ACTIVE", "INACTIVE", "ARCHIVED"]).optional(),
  notes: optionalText(3000),
});

export const noteSchema = z.object({
  content: text(3000),
});

export const websiteSettingSchema = z.object({
  value: z.union([z.string(), z.number(), z.boolean(), z.record(z.string(), z.unknown())]),
  type: z.enum(["STRING", "NUMBER", "BOOLEAN", "JSON"]),
});

export const documentSchema = z.object({
  title: text(180),
  description: optionalText(1000),
  fileUrl: z.string().trim().url(),
  fileType: text(80),
  category: text(100),
  isPublic: z.coerce.boolean().optional(),
});

export const userCreateSchema = z.object({
  name: text(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(10).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "SALES", "OPERATIONS", "VIEWER"]),
  isActive: z.coerce.boolean().optional(),
});

export const userUpdateSchema = userCreateSchema
  .omit({ password: true })
  .extend({ password: userCreateSchema.shape.password.optional() })
  .partial();
