import { prisma } from "../config/prisma.js";

export async function logActivity(input: {
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: unknown;
}) {
  await prisma.activityLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata as never,
    },
  });
}
