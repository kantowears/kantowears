import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  const settlements = await prisma.settlement.findMany({
    orderBy: { settledAt: "desc" },
  });

  return NextResponse.json({ settlements });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      gateway?: string;
      settlementReference?: string;
      grossAmount?: number;
      gatewayFees?: number;
      bankName?: string;
      settledAt?: string;
      status?: string;
      notes?: string;
    };

    const gateway = (body.gateway || "PAYSTACK").trim().toUpperCase();
    const settlementReference =
      body.settlementReference?.trim() ||
      `STL-${Date.now().toString(36).toUpperCase()}`;
    const grossAmount = Number(body.grossAmount ?? 0);
    const gatewayFees = Math.max(0, Number(body.gatewayFees ?? 0));

    if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
      return NextResponse.json(
        { error: "Gross amount must be greater than zero." },
        { status: 400 }
      );
    }

    const settledAmount = Number(
      Math.max(0, grossAmount - gatewayFees).toFixed(2)
    );
    const settledAt = body.settledAt ? new Date(body.settledAt) : new Date();

    const settlement = await prisma.$transaction(async (tx) => {
      const created = await tx.settlement.create({
        data: {
          gateway,
          settlementReference,
          grossAmount: Number(grossAmount.toFixed(2)),
          gatewayFees: Number(gatewayFees.toFixed(2)),
          settledAmount,
          currency: "NGN",
          bankName: body.bankName?.trim() || null,
          settledAt,
          status: (body.status || "SETTLED").trim().toUpperCase(),
          notes: body.notes?.trim() || null,
          recordedBy: admin.email,
        },
      });

      await tx.accountingLedgerEntry.create({
        data: {
          entryDate: settledAt,
          type: "SETTLEMENT",
          category: gateway,
          reference: settlementReference,
          debit: 0,
          credit: settledAmount,
          netAmount: settledAmount,
          description: `Bank settlement via ${gateway}${body.bankName ? ` (${body.bankName})` : ""}`,
          createdBy: admin.email,
        },
      });

      return created;
    });

    await logAdminActivity({
      admin,
      action: "SETTLEMENT_RECORDED",
      entityType: "ACCOUNTING",
      entityId: settlement.id,
      details: `Recorded ${settlement.gateway} settlement ${settlement.settlementReference}: $${settlement.settledAmount}`,
    });

    return NextResponse.json({ settlement }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/accounting/settlements]", err);
    return NextResponse.json(
      { error: "Failed to record settlement" },
      { status: 500 }
    );
  }
}
