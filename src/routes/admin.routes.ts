import { Router } from "express";
import { z } from "zod";
import { getDashboard } from "../controllers/dashboard.controller.js";
import { createCrudController } from "../controllers/crud.controller.js";
import {
  addInquiryNote,
  assignInquiry,
  convertCalculatorToLead,
  createUser,
  getActivityLog,
  listUsers,
  patchWebsiteSetting,
  updateInquiryStatus,
  updateUser,
} from "../controllers/workflow.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import { listQuerySchema } from "../validators/common.js";
import {
  calculatorSubmissionSchema,
  companySchema,
  documentSchema,
  inquirySchema,
  noteSchema,
  quoteRequestSchema,
  sampleRequestSchema,
  userCreateSchema,
  userUpdateSchema,
  websiteSettingSchema,
} from "../validators/schemas.js";

export const adminRouter = Router();

const canEdit = requireRole(["SUPER_ADMIN", "ADMIN", "SALES", "OPERATIONS"]);
const canManage = requireRole(["SUPER_ADMIN", "ADMIN"]);
const canSuperAdmin = requireRole(["SUPER_ADMIN"]);

const inquiries = createCrudController({
  model: "inquiry",
  entityType: "Inquiry",
  searchFields: ["name", "email", "companyName", "message"],
  include: { assignedTo: { select: { id: true, name: true, email: true } }, company: true, notes: { orderBy: { createdAt: "desc" }, include: { createdBy: { select: { name: true } } } } },
});
const quoteRequests = createCrudController({ model: "quoteRequest", entityType: "QuoteRequest", searchFields: ["contactPerson", "email", "productCategory"], include: { company: true, notes: true } });
const sampleRequests = createCrudController({ model: "sampleRequest", entityType: "SampleRequest", searchFields: ["contactPerson", "email", "requestedMaterialType"], include: { company: true, notes: true } });
const companies = createCrudController({ model: "company", entityType: "Company", searchFields: ["companyName", "email", "contactPerson", "industry"], include: { inquiries: true, quoteRequests: true, sampleRequests: true, adminNotes: true, calculatorSubmissions: true } });
const calculatorSubmissions = createCrudController({ model: "calculatorSubmission", entityType: "CalculatorSubmission", searchFields: ["companyName", "contactPerson", "email", "plasticType"], include: { company: true } });
const websiteSettings = createCrudController({ model: "websiteSetting", entityType: "WebsiteSetting", searchFields: ["key"] });
const documents = createCrudController({ model: "documentAsset", entityType: "DocumentAsset", searchFields: ["title", "category", "fileType"] });

adminRouter.use(requireAuth);

adminRouter.get("/admin/dashboard", getDashboard);

adminRouter.get("/inquiries", validateQuery(listQuerySchema), inquiries.list);
adminRouter.get("/inquiries/:id", inquiries.get);
adminRouter.post("/inquiries", canEdit, validateBody(inquirySchema), inquiries.create);
adminRouter.patch("/inquiries/:id", canEdit, validateBody(inquirySchema.partial()), inquiries.update);
adminRouter.delete("/inquiries/:id", canManage, inquiries.remove);
adminRouter.post("/inquiries/:id/notes", canEdit, validateBody(noteSchema), addInquiryNote);
adminRouter.patch("/inquiries/:id/status", canEdit, validateBody(z.object({ status: inquirySchema.shape.status.unwrap() })), updateInquiryStatus);
adminRouter.patch("/inquiries/:id/assign", canEdit, validateBody(z.object({ assignedToId: z.string().min(1) })), assignInquiry);

adminRouter.get("/quote-requests", validateQuery(listQuerySchema), quoteRequests.list);
adminRouter.get("/quote-requests/:id", quoteRequests.get);
adminRouter.post("/quote-requests", canEdit, validateBody(quoteRequestSchema), quoteRequests.create);
adminRouter.patch("/quote-requests/:id", canEdit, validateBody(quoteRequestSchema.partial()), quoteRequests.update);
adminRouter.delete("/quote-requests/:id", canManage, quoteRequests.remove);

adminRouter.get("/sample-requests", validateQuery(listQuerySchema), sampleRequests.list);
adminRouter.get("/sample-requests/:id", sampleRequests.get);
adminRouter.post("/sample-requests", canEdit, validateBody(sampleRequestSchema), sampleRequests.create);
adminRouter.patch("/sample-requests/:id", canEdit, validateBody(sampleRequestSchema.partial()), sampleRequests.update);
adminRouter.delete("/sample-requests/:id", canManage, sampleRequests.remove);

adminRouter.get("/companies", validateQuery(listQuerySchema), companies.list);
adminRouter.get("/companies/:id", companies.get);
adminRouter.post("/companies", canEdit, validateBody(companySchema), companies.create);
adminRouter.patch("/companies/:id", canEdit, validateBody(companySchema.partial()), companies.update);
adminRouter.delete("/companies/:id", canManage, companies.remove);

adminRouter.get("/calculator-submissions", validateQuery(listQuerySchema), calculatorSubmissions.list);
adminRouter.get("/calculator-submissions/:id", calculatorSubmissions.get);
adminRouter.post("/calculator-submissions", canEdit, validateBody(calculatorSubmissionSchema), calculatorSubmissions.create);
adminRouter.patch("/calculator-submissions/:id/convert-to-lead", canEdit, convertCalculatorToLead);

adminRouter.get("/website-settings", websiteSettings.list);
adminRouter.patch("/website-settings/:key", canManage, validateBody(websiteSettingSchema), patchWebsiteSetting);

adminRouter.get("/documents", validateQuery(listQuerySchema), documents.list);
adminRouter.post("/documents", canEdit, validateBody(documentSchema), documents.create);
adminRouter.patch("/documents/:id", canEdit, validateBody(documentSchema.partial()), documents.update);
adminRouter.delete("/documents/:id", canManage, documents.remove);

adminRouter.get("/activity-log", canManage, getActivityLog);
adminRouter.get("/users", canManage, listUsers);
adminRouter.post("/users", canSuperAdmin, validateBody(userCreateSchema), createUser);
adminRouter.patch("/users/:id", canSuperAdmin, validateBody(userUpdateSchema), updateUser);
