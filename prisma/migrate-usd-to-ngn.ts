import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const RATE = 1600;

function roundNgn(val: number): number {
  return Math.round(val * RATE);
}

async function main() {
  const force = process.argv.includes("--force");
  const config = await prisma.storeConfig.findUnique({
    where: { id: "default" },
  });

  if (config && config.currency === "NGN" && !force) {
    console.log(
      "StoreConfig is already NGN. Skipping migration (pass --force to run anyway)."
    );
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      UPDATE "Product"
      SET "price" = ROUND("price" * ${RATE}),
          "discountPrice" = CASE WHEN "discountPrice" IS NOT NULL THEN ROUND("discountPrice" * ${RATE}) ELSE NULL END,
          "productionCost" = ROUND("productionCost" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "ProductVariation"
      SET "productionCost" = ROUND("productionCost" * ${RATE})
      WHERE "productionCost" IS NOT NULL
    `;

    await tx.$executeRaw`
      UPDATE "BusPark"
      SET "transportCharge" = ROUND("transportCharge" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "Order"
      SET "transportCharge" = ROUND("transportCharge" * ${RATE}),
          "subtotal" = ROUND("subtotal" * ${RATE}),
          "deliveryFee" = ROUND("deliveryFee" * ${RATE}),
          "totalAmount" = ROUND("totalAmount" * ${RATE}),
          "totalCost" = ROUND("totalCost" * ${RATE}),
          "grossProfit" = ROUND("grossProfit" * ${RATE}),
          "gatewayFee" = ROUND("gatewayFee" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "OrderItem"
      SET "unitPrice" = ROUND("unitPrice" * ${RATE}),
          "unitCost" = ROUND("unitCost" * ${RATE}),
          "lineTotal" = ROUND("lineTotal" * ${RATE}),
          "lineCost" = ROUND("lineCost" * ${RATE}),
          "grossProfit" = ROUND("grossProfit" * ${RATE})
    `;

    const invoices = await tx.invoice.findMany({
      select: {
        id: true,
        subtotal: true,
        transportCharge: true,
        totalAmount: true,
        itemsJson: true,
      },
    });
    for (const inv of invoices) {
      let nextItemsJson = inv.itemsJson;
      try {
        const parsed = JSON.parse(inv.itemsJson) as Array<
          Record<string, unknown>
        >;
        if (Array.isArray(parsed)) {
          nextItemsJson = JSON.stringify(
            parsed.map((item) => ({
              ...item,
              ...(typeof item.unitPrice === "number"
                ? { unitPrice: roundNgn(item.unitPrice) }
                : {}),
              ...(typeof item.lineTotal === "number"
                ? { lineTotal: roundNgn(item.lineTotal) }
                : {}),
            }))
          );
        }
      } catch {
        // Keep original itemsJson if unparseable
      }

      await tx.invoice.update({
        where: { id: inv.id },
        data: {
          subtotal: roundNgn(inv.subtotal),
          transportCharge: roundNgn(inv.transportCharge),
          totalAmount: roundNgn(inv.totalAmount),
          itemsJson: nextItemsJson,
        },
      });
    }

    await tx.$executeRaw`
      UPDATE "PaymentTransaction"
      SET "amount" = ROUND("amount" * ${RATE}),
          "gatewayFee" = ROUND("gatewayFee" * ${RATE}),
          "netAmount" = ROUND("netAmount" * ${RATE}),
          "refundedAmount" = ROUND("refundedAmount" * ${RATE}),
          "currency" = 'NGN'
    `;

    await tx.$executeRaw`
      UPDATE "ProductionCostRecord"
      SET "materialCost" = ROUND("materialCost" * ${RATE}),
          "sewingCost" = ROUND("sewingCost" * ${RATE}),
          "buttonsCost" = ROUND("buttonsCost" * ${RATE}),
          "labelsCost" = ROUND("labelsCost" * ${RATE}),
          "packagingCost" = ROUND("packagingCost" * ${RATE}),
          "otherCost" = ROUND("otherCost" * ${RATE}),
          "totalBatchCost" = ROUND("totalBatchCost" * ${RATE}),
          "unitCost" = ROUND("unitCost" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "Expense"
      SET "amount" = ROUND("amount" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "Refund"
      SET "amount" = ROUND("amount" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "AccountingLedgerEntry"
      SET "debit" = ROUND("debit" * ${RATE}),
          "credit" = ROUND("credit" * ${RATE}),
          "netAmount" = ROUND("netAmount" * ${RATE})
    `;

    await tx.$executeRaw`
      UPDATE "Settlement"
      SET "grossAmount" = ROUND("grossAmount" * ${RATE}),
          "gatewayFees" = ROUND("gatewayFees" * ${RATE}),
          "settledAmount" = ROUND("settledAmount" * ${RATE}),
          "currency" = 'NGN'
    `;

    if (config) {
      let nextRulesJson = config.deliveryRulesJson;
      try {
        const parsed = JSON.parse(config.deliveryRulesJson) as Array<{
          state?: string;
          fee?: number;
        }>;
        if (Array.isArray(parsed)) {
          nextRulesJson = JSON.stringify(
            parsed.map((r) => ({
              ...r,
              fee: typeof r.fee === "number" ? roundNgn(r.fee) : 0,
            }))
          );
        }
      } catch {
        // Keep original deliveryRulesJson if unparseable
      }

      await tx.storeConfig.update({
        where: { id: "default" },
        data: {
          currency: "NGN",
          currencySymbol: "₦",
          defaultDeliveryFee: roundNgn(config.defaultDeliveryFee),
          freeShippingThreshold: roundNgn(config.freeShippingThreshold),
          deliveryRulesJson: nextRulesJson,
        },
      });
    }
  });

  console.log("Successfully migrated all monetary values from USD to NGN.");
}

main()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
