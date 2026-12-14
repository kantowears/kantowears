import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";

export async function GET(request: NextRequest) {
  const { error } = await requireAdminApi({ adminOnly: true });
  if (error) return error;

  const entityType = request.nextUrl.searchParams.get("entityType");
  const limitParam = Number(request.nextUrl.searchParams.get("limit") || "100");
  const take = Math.min(200, Math.max(10, Number.isFinite(limitParam) ? limitParam : 100));

  const logs = await prisma.activityLog.findMany({
    where: entityType && entityType !== "ALL" ? { entityType } : undefined,
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json({ logs });
}
