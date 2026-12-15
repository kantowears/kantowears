import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-api";
import { logAdminActivity } from "@/lib/activity";

export async function GET() {
  const { error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  const expenses = await prisma.expense.findMany({
    orderBy: { expenseDate: "desc" },
  });

  return NextResponse.json({ expenses });
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireAdminApi({ permission: "manage_accounting" });
  if (error) return error;

  try {
    const body = (await request.json()) as {
      category?: string;
      description?: string;
      amount?: number;
      expenseDate?: string;
      reference?: string;
      notes?: string;
    };

    const category = body.category?.trim().toUpperCase();
    const description = body.description?.trim();
    const amount = Number(body.amount ?? 0);

    if (!category || !description || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Category, description, and a positive amount are required." },
        { status: 400 }
      );
    }

    const expenseDate = body.expenseDate ? new Date(body.expenseDate) : new Date();
    const ref =
      body.reference?.trim() ||
      `EXP-${Date.now().toString(36).toUpperCase()}`;

    const expense = await prisma.$transaction(async (tx) => {
      const created = await tx.expense.create({
        data: {
          category,
          description,
          amount: Number(amount.toFixed(2)),
          expenseDate,
          reference: ref,
          recordedBy: admin.email,
          notes: body.notes?.trim() || null,
        },
      });

      await tx.accountingLedgerEntry.create({
        data: {
          entryDate: expenseDate,
          type: "EXPENSE",
          category,
          reference: ref,
          debit: Number(amount.toFixed(2)),
          credit: 0,
          netAmount: -Number(amount.toFixed(2)),
          description: `${category}: ${description}`,
          createdBy: admin.email,
        },
      });

      return created;
    });

    await logAdminActivity({
      admin,
      action: "EXPENSE_RECORDED",
      entityType: "ACCOUNTING",
      entityId: expense.id,
      details: `Recorded ${expense.category} expense: ${expense.description} ($${expense.amount})`,
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/accounting/expenses]", err);
    return NextResponse.json(
      { error: "Failed to record expense" },
      { status: 500 }
    );
  }
}
