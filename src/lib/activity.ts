import { prisma } from "@/lib/prisma";
import type { AdminSessionPayload } from "@/lib/auth";

export type ActivityEntityType =
  | "PRODUCT"
  | "INVENTORY"
  | "ORDER"
  | "PAYMENT"
  | "BUS_PARK"
  | "INVOICE"
  | "ACCOUNTING"
  | "CATEGORY"
  | "BANNER"
  | "SETTINGS"
  | "STAFF"
  | "AUTH";

export async function logAdminActivity(params: {
  admin: Pick<AdminSessionPayload, "id" | "email" | "name" | "role">;
  action: string;
  entityType: ActivityEntityType;
  entityId?: string | null;
  details?: string | null;
}) {
  try {
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { id: params.admin.id },
      select: { id: true },
    });

    await prisma.activityLog.create({
      data: {
        adminUserId: existingAdmin ? existingAdmin.id : null,
        userEmail: params.admin.email,
        userName: params.admin.name,
        userRole: params.admin.role,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
      },
    });
  } catch (err) {
    console.error("[logAdminActivity]", err);
  }
}
