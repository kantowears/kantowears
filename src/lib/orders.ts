import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { generateInvoiceNumber } from "@/lib/invoices";

export const ORDER_FULFILMENT_FLOW = [
  "PENDING",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "DISPATCHED_TO_BUS_PARK",
  "READY_FOR_PICKUP",
  "COLLECTED",
] as const;

export const ORDER_STATUSES = [
  ...ORDER_FULFILMENT_FLOW,
  "STOCK_CONFLICT",
  "CANCELLED",
  "REFUNDED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  PENDING_PAYMENT: "Pending Payment",
  PAID: "Paid",
  PROCESSING: "Processing",
  READY_FOR_DISPATCH: "Ready for Dispatch",
  DISPATCHED_TO_BUS_PARK: "Dispatched to Bus Park",
  SHIPPED: "Dispatched to Bus Park",
  READY_FOR_PICKUP: "Ready for Pickup",
  COLLECTED: "Collected",
  DELIVERED: "Collected",
  STOCK_CONFLICT: "Stock Conflict (Action Required)",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function formatOrderStatus(status: string): string {
  return ORDER_STATUS_LABELS[status] || status.replace(/_/g, " ");
}

export interface DeliveryRule {
  state: string;
  fee: number;
}

export function generateOrderReference(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KNT-${year}-${suffix}`;
}

export function calculateDeliveryFee(
  subtotal: number,
  state: string,
  config: {
    defaultDeliveryFee: number;
    freeShippingThreshold: number;
    deliveryRulesJson: string;
  }
): number {
  if (
    config.freeShippingThreshold > 0 &&
    subtotal >= config.freeShippingThreshold
  ) {
    return 0;
  }
  try {
    const rules = JSON.parse(config.deliveryRulesJson) as DeliveryRule[];
    if (Array.isArray(rules)) {
      const normalized = state.trim().toLowerCase();
      const matched = rules.find(
        (r) => r.state.trim().toLowerCase() === normalized
      );
      if (matched && typeof matched.fee === "number" && matched.fee >= 0) {
        return matched.fee;
      }
    }
  } catch {
    // fallback to default fee
  }
  return config.defaultDeliveryFee;
}

export async function confirmOrderPayment(params: {
  orderId: string;
  transactionRef: string;
  amount: number;
  gatewayFee?: number;
  paymentMethod?: string;
  gatewayStatus?: string;
  completedAt?: Date | string;
  rawPayload?: string;
  changedBy?: string;
}) {
  const {
    orderId,
    transactionRef,
    amount,
    gatewayFee = 0,
    paymentMethod,
    gatewayStatus,
    completedAt,
    rawPayload,
    changedBy = "PAYMENT_GATEWAY",
  } = params;

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        invoices: { select: { id: true } },
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Idempotency guard: prevent duplicate payment processing & stock deduction
    if (
      order.paymentStatus === "PAID" &&
      (order.stockDeducted || order.status === "STOCK_CONFLICT")
    ) {
      return {
        alreadyProcessed: true,
        stockConflict: order.status === "STOCK_CONFLICT",
        order,
      };
    }

    if (amount + 0.01 < order.totalAmount) {
      throw new Error(
        `Paid amount (${amount}) is less than order total (${order.totalAmount})`
      );
    }

    const verifiedFee = Number(Math.max(0, gatewayFee).toFixed(2));
    const netAmount = Number(Math.max(0, amount - verifiedFee).toFixed(2));
    const now = new Date();

    // Pre-check stock availability for all items before deducting any inventory
    const insufficientItems: string[] = [];
    if (!order.stockDeducted) {
      for (const item of order.items) {
        if (!item.variationId) continue;
        const variation = await tx.productVariation.findUnique({
          where: { id: item.variationId },
          select: { stock: true },
        });
        if (!variation || variation.stock < item.quantity) {
          const available = variation?.stock ?? 0;
          insufficientItems.push(
            `${item.productName} (${item.size}: needed ${item.quantity}, available ${available})`
          );
        }
      }
    }

    if (insufficientItems.length > 0) {
      // Record verified payment but flag order for admin resolution; do NOT deduct stock or recognize revenue
      await tx.paymentTransaction.updateMany({
        where: { reference: transactionRef },
        data: {
          status: "SUCCEEDED",
          gatewayFee: verifiedFee,
          netAmount,
          verifiedAt: now,
          rawPayload: rawPayload ?? undefined,
        },
      });

      const flaggedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          status: "STOCK_CONFLICT",
          stockDeducted: false,
          gatewayFee: verifiedFee,
          paidAt: now,
          statusHistory: {
            create: {
              status: "STOCK_CONFLICT",
              note: `Payment verified (${transactionRef}), but stock is unavailable: ${insufficientItems.join("; ")}. Flagged for administrative resolution; inventory not deducted.`,
              changedBy,
            },
          },
        },
        include: {
          items: true,
          payments: true,
          invoices: { orderBy: { createdAt: "desc" } },
          statusHistory: { orderBy: { createdAt: "desc" } },
        },
      });

      return {
        alreadyProcessed: false,
        stockConflict: true,
        conflictItems: insufficientItems,
        order: flaggedOrder,
      };
    }

    let totalOrderCost = 0;

    // Deduct stock atomically and snapshot production cost at time of sale
    for (const item of order.items) {
      let unitCost = item.unitCost;

      if (item.variationId) {
        const variation = await tx.productVariation.findUnique({
          where: { id: item.variationId },
          include: { product: { select: { productionCost: true } } },
        });

        if (variation) {
          if (!order.stockDeducted) {
            await tx.productVariation.update({
              where: { id: item.variationId },
              data: {
                stock: { decrement: item.quantity },
                quantitySold: { increment: item.quantity },
              },
            });
            await tx.inventoryAdjustment.create({
              data: {
                productId: item.productId,
                productName: item.productName,
                variationId: variation.id,
                variationLabel: `${variation.size} / ${variation.color} (${variation.sku})`,
                previousQuantity: variation.stock,
                newQuantity: variation.stock - item.quantity,
                delta: -item.quantity,
                adjustmentType: "ORDER_DEDUCTION",
                reason: `Order ${order.orderReference} payment verified (${transactionRef})`,
                userEmail: changedBy,
                userName: changedBy,
              },
            });
          }

          if (unitCost <= 0) {
            unitCost = Number(
              (variation.productionCost ?? variation.product.productionCost ?? 0).toFixed(2)
            );
          }
        }
      } else if (unitCost <= 0 && item.productId) {
        const prod = await tx.product.findUnique({
          where: { id: item.productId },
          select: { productionCost: true },
        });
        unitCost = Number((prod?.productionCost ?? 0).toFixed(2));
      }

      const lineCost = Number((unitCost * item.quantity).toFixed(2));
      const itemGrossProfit = Number((item.lineTotal - lineCost).toFixed(2));
      totalOrderCost = Number((totalOrderCost + lineCost).toFixed(2));

      await tx.orderItem.update({
        where: { id: item.id },
        data: {
          unitCost,
          lineCost,
          grossProfit: itemGrossProfit,
        },
      });
    }

    const grossProfit = Number((order.totalAmount - totalOrderCost).toFixed(2));

    const resolvedCompletedAt = completedAt ? new Date(completedAt) : now;
    const matchedPayment = await tx.paymentTransaction.findUnique({
      where: { reference: transactionRef },
      select: { id: true },
    });

    if (matchedPayment) {
      await tx.paymentTransaction.update({
        where: { id: matchedPayment.id },
        data: {
          status: "SUCCESSFUL",
          gatewayStatus: gatewayStatus ?? "success",
          paymentMethod: paymentMethod ?? undefined,
          gatewayFee: verifiedFee,
          netAmount,
          failureReason: null,
          verifiedAt: now,
          completedAt: resolvedCompletedAt,
          rawPayload: rawPayload ?? undefined,
          statusHistory: {
            create: {
              status: "SUCCESSFUL",
              gatewayStatus: gatewayStatus ?? "success",
              note: `Payment verified (${transactionRef})`,
              changedBy,
            },
          },
        },
      });
    }

    const nextStatus =
      order.status === "PENDING" || order.status === "PENDING_PAYMENT"
        ? "PROCESSING"
        : order.status;

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        status: nextStatus,
        stockDeducted: true,
        totalCost: totalOrderCost,
        grossProfit,
        gatewayFee: verifiedFee,
        paidAt: now,
        statusHistory: {
          create: {
            status: nextStatus,
            note: `Payment verified (${transactionRef}); inventory deducted & profit recorded.`,
            changedBy,
          },
        },
      },
      include: {
        items: true,
        payments: true,
        invoices: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    // Record Accounting Ledger entries
    await tx.accountingLedgerEntry.createMany({
      data: [
        {
          entryDate: now,
          type: "REVENUE",
          category: "SALES_REVENUE",
          reference: order.orderReference,
          orderId: order.id,
          debit: 0,
          credit: order.totalAmount,
          netAmount: order.totalAmount,
          description: `Verified sale for order ${order.orderReference}`,
          createdBy: changedBy,
        },
        {
          entryDate: now,
          type: "COGS",
          category: "PRODUCTION_COST",
          reference: order.orderReference,
          orderId: order.id,
          debit: totalOrderCost,
          credit: 0,
          netAmount: -totalOrderCost,
          description: `Cost of goods sold for order ${order.orderReference}`,
          createdBy: changedBy,
        },
        ...(verifiedFee > 0
          ? [
              {
                entryDate: now,
                type: "GATEWAY_FEE",
                category: "PAYMENT_PROCESSING",
                reference: transactionRef,
                orderId: order.id,
                debit: verifiedFee,
                credit: 0,
                netAmount: -verifiedFee,
                description: `Payment gateway fee (${transactionRef})`,
                createdBy: changedBy,
              },
            ]
          : []),
      ],
    });

    // Auto-generate customer receipt / invoice if not yet issued
    if (order.invoices.length === 0) {
      const invoiceNumber = generateInvoiceNumber();
      await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          orderReference: order.orderReference,
          invoiceDate: now,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerEmail: order.customerEmail,
          busParkName:
            order.busParkName ||
            `${order.busParkCity || order.city}, ${order.busParkState || order.state}`,
          busParkAddress:
            order.busParkAddress ||
            order.deliveryAddress ||
            `${order.city}, ${order.state}`,
          itemsJson: JSON.stringify(
            updatedOrder.items.map((item) => ({
              productName: item.productName,
              size: item.size,
              colorway: item.colorway,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            }))
          ),
          subtotal: order.subtotal,
          transportCharge: order.transportCharge || order.deliveryFee,
          totalAmount: order.totalAmount,
          paymentStatus: "PAID",
          isAttachedToOrder: true,
          generatedBy: changedBy,
          notes: `Official payment receipt (${transactionRef})`,
        },
      });
    }

    return { alreadyProcessed: false, stockConflict: false, order: updatedOrder };
  });
}

export async function updateOrderStatusWithInventory(params: {
  orderId: string;
  newStatus: OrderStatus;
  note?: string;
  changedBy: string;
  restoreStock?: boolean;
  dispatchDate?: Date | null;
  transportCompany?: string | null;
  waybillReference?: string | null;
  collectionConfirmed?: boolean;
  collectionNote?: string | null;
}) {
  const {
    orderId,
    newStatus,
    note,
    changedBy,
    restoreStock = false,
    dispatchDate,
    transportCompany,
    waybillReference,
    collectionConfirmed = false,
    collectionNote,
  } = params;

  if (newStatus === "COLLECTED" && !collectionConfirmed) {
    throw new Error(
      "Collection confirmation is required before marking an order as Collected."
    );
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new Error("Order not found");

    const shouldRestoreStock =
      order.stockDeducted &&
      (newStatus === "CANCELLED" || (newStatus === "REFUNDED" && restoreStock));

    if (shouldRestoreStock) {
      for (const item of order.items) {
        if (!item.variationId) continue;
        const variation = await tx.productVariation.findUnique({
          where: { id: item.variationId },
        });
        if (!variation) continue;
        await tx.productVariation.update({
          where: { id: item.variationId },
          data: {
            stock: { increment: item.quantity },
            ...(newStatus === "REFUNDED"
              ? { quantityReturned: { increment: item.quantity } }
              : {}),
          },
        });
        await tx.inventoryAdjustment.create({
          data: {
            productId: item.productId,
            productName: item.productName,
            variationId: variation.id,
            variationLabel: `${variation.size} / ${variation.color} (${variation.sku})`,
            previousQuantity: variation.stock,
            newQuantity: variation.stock + item.quantity,
            delta: item.quantity,
            adjustmentType:
              newStatus === "REFUNDED" ? "REFUND_RESTORE" : "ORDER_RELEASE",
            reason:
              note ||
              (newStatus === "REFUNDED"
                ? `Order ${order.orderReference} refunded (returned items received & approved)`
                : `Order ${order.orderReference} cancelled — reserved stock released`),
            userEmail: changedBy,
            userName: changedBy,
          },
        });
      }
    }

    const now = new Date();
    if (newStatus === "REFUNDED" && order.status !== "REFUNDED") {
      const paidTx = await tx.paymentTransaction.findFirst({
        where: {
          orderId: order.id,
          status: { in: ["SUCCESSFUL", "SUCCEEDED", "PARTIALLY_REFUNDED"] },
        },
        orderBy: { createdAt: "desc" },
      });

      if (paidTx) {
        await tx.paymentTransaction.update({
          where: { id: paidTx.id },
          data: {
            status: "REFUNDED",
            gatewayStatus: "reversed",
            refundedAmount: paidTx.amount,
            statusHistory: {
              create: {
                status: "REFUNDED",
                gatewayStatus: "reversed",
                note: note || `Order ${order.orderReference} refunded`,
                changedBy,
              },
            },
          },
        });
      }

      await tx.refund.create({
        data: {
          orderId: order.id,
          orderReference: order.orderReference,
          paymentTransactionId: paidTx?.id ?? null,
          paymentReference: paidTx?.reference ?? null,
          amount: order.totalAmount,
          reason: note || "Customer refund processed",
          restocked: shouldRestoreStock,
          processedBy: changedBy,
          refundedAt: now,
        },
      });
      await tx.accountingLedgerEntry.create({
        data: {
          entryDate: now,
          type: "REFUND",
          category: "CUSTOMER_REFUND",
          reference: order.orderReference,
          orderId: order.id,
          debit: order.totalAmount,
          credit: 0,
          netAmount: -order.totalAmount,
          description: note || `Refund for order ${order.orderReference}`,
          createdBy: changedBy,
        },
      });
    }
    const resolvedDispatchDate =
      dispatchDate !== undefined
        ? dispatchDate
        : newStatus === "DISPATCHED_TO_BUS_PARK" && !order.dispatchDate
        ? now
        : order.dispatchDate;

    const resolvedReadyAt =
      newStatus === "READY_FOR_PICKUP" && !order.readyForPickupAt
        ? now
        : order.readyForPickupAt;

    const resolvedCollectedAt =
      newStatus === "COLLECTED" ? now : order.collectedAt;

    const resolvedNote =
      note ||
      (newStatus === "COLLECTED" && collectionNote
        ? `Collection confirmed: ${collectionNote}`
        : shouldRestoreStock
        ? `Status updated to ${formatOrderStatus(newStatus)}; inventory restored.`
        : `Status updated to ${formatOrderStatus(newStatus)}`);

    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: newStatus,
        stockDeducted: shouldRestoreStock ? false : order.stockDeducted,
        paymentStatus:
          newStatus === "REFUNDED" ? "REFUNDED" : order.paymentStatus,
        dispatchDate: resolvedDispatchDate,
        transportCompany:
          transportCompany !== undefined
            ? transportCompany
            : order.transportCompany,
        waybillReference:
          waybillReference !== undefined
            ? waybillReference
            : order.waybillReference,
        readyForPickupAt: resolvedReadyAt,
        collectedAt: resolvedCollectedAt,
        collectionConfirmedBy:
          newStatus === "COLLECTED" ? changedBy : order.collectionConfirmedBy,
        collectionNote:
          newStatus === "COLLECTED"
            ? collectionNote ?? order.collectionNote
            : order.collectionNote,
        statusHistory: {
          create: {
            status: newStatus,
            note: resolvedNote,
            changedBy,
          },
        },
      },
      include: {
        items: true,
        payments: true,
        invoices: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    return updated;
  });
}
