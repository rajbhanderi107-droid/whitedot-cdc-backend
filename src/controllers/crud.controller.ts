import type { Request, Response } from "express";
import type { PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middleware/error.js";
import { logActivity } from "../services/activity.service.js";
import { created, ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitizeObject } from "../utils/sanitize.js";

type ModelDelegate = {
  findMany(args?: unknown): Promise<unknown[]>;
  findUnique(args: unknown): Promise<unknown>;
  create(args: unknown): Promise<unknown>;
  update(args: unknown): Promise<unknown>;
  delete(args: unknown): Promise<unknown>;
  count(args?: unknown): Promise<number>;
};

type ModelName = keyof Pick<
  PrismaClient,
  | "inquiry"
  | "quoteRequest"
  | "sampleRequest"
  | "company"
  | "calculatorSubmission"
  | "websiteSetting"
  | "documentAsset"
  | "user"
>;

type CrudOptions = {
  model: ModelName;
  entityType: string;
  searchFields?: string[];
  include?: Record<string, unknown>;
  omitCreateFields?: string[];
};

const delegate = (model: ModelName) => prisma[model] as unknown as ModelDelegate;

const paramId = (req: Request) => {
  const id = req.params.id;
  if (!id || Array.isArray(id)) throw new AppError(400, "Invalid record id");
  return id;
};

function cleanBody(body: Record<string, unknown>, omit: string[] = []) {
  const cleaned = sanitizeObject(body);
  for (const key of omit) delete cleaned[key];
  return Object.fromEntries(Object.entries(cleaned).filter(([, value]) => value !== "" && value !== undefined));
}

function buildWhere(query: Request["query"], searchFields: string[]) {
  const where: Record<string, unknown> = {};
  if (query.status) where.status = query.status;
  if (query.search && searchFields.length) {
    where.OR = searchFields.map((field) => ({ [field]: { contains: query.search, mode: "insensitive" } }));
  }
  return where;
}

export function createCrudController(options: CrudOptions) {
  const model = delegate(options.model);

  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const page = Number(req.query.page ?? 1);
      const pageSize = Number(req.query.pageSize ?? 20);
      const where = buildWhere(req.query, options.searchFields ?? []);
      const [items, total] = await Promise.all([
        model.findMany({
          where,
          include: options.include,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        model.count({ where }),
      ]);
      return ok(res, { items, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
    }),

    get: asyncHandler(async (req: Request, res: Response) => {
      const id = paramId(req);
      const item = await model.findUnique({ where: { id }, include: options.include });
      if (!item) throw new AppError(404, `${options.entityType} not found`);
      return ok(res, item);
    }),

    create: asyncHandler(async (req: Request, res: Response) => {
      const item = await model.create({ data: cleanBody(req.body, options.omitCreateFields) });
      await logActivity({
        userId: req.user?.id,
        action: "CREATE",
        entityType: options.entityType,
        entityId: (item as { id?: string }).id,
      });
      return created(res, item);
    }),

    update: asyncHandler(async (req: Request, res: Response) => {
      const id = paramId(req);
      const item = await model.update({ where: { id }, data: cleanBody(req.body) });
      await logActivity({ userId: req.user?.id, action: "UPDATE", entityType: options.entityType, entityId: id });
      return ok(res, item, "Updated");
    }),

    remove: asyncHandler(async (req: Request, res: Response) => {
      const id = paramId(req);
      await model.delete({ where: { id } });
      await logActivity({ userId: req.user?.id, action: "DELETE", entityType: options.entityType, entityId: id });
      return ok(res, null, "Deleted");
    }),
  };
}
