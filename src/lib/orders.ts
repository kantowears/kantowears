import crypto from "crypto";
import { prisma } from "@/lib/prisma";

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
  rawPayload?: string;
  changedBy?: string;
}) {
  const { orderId, transactionRef, amount, rawPayload, changedBy = "BACHS_WEBHOOK" } = params;

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Idempotency guard: prevent duplicate payment processing & stock deduction
    if (order.paymentStatus === "PAID" && order.stockDeducted) {
      return { alreadyProcessed: true, order };
    }

    if (amount + 0.01 < order.totalAmount) {
      throw new Error(
        `Paid amount (${amount}) is less than order total (${order.totalAmount})`
      );
    }

    // Deduct stock atomically if not yet deducted
    if (!order.stockDeducted) {
      for (const item of order.items) {
        if (!item.variationId) continue;
        const variation = await tx.productVariation.findUnique({
          where: { id: item.variationId },
        });
        if (!variation || variation.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${item.productName} (${item.size})`
          );
        }
        await tx.productVariation.update({
          where: { id: item.variationId },
          data: { stock: { decrement: item.quantity } },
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
            reason: `Order ${order.orderReference} payment confirmed`,
            userEmail: changedBy,
            userName: changedBy,
          },
        });
      }
    }

    await tx.paymentTransaction.updateMany({
      where: { reference: transactionRef },
      data: {
        status: "SUCCEEDED",
        verifiedAt: new Date(),
        rawPayload: rawPayload ?? undefined,
      },
    });

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        status: order.status === "PENDING_PAYMENT" ? "PAID" : order.status,
        stockDeducted: true,
        statusHistory: {
          create: {
            status: "PAID",
            note: `Payment verified (${transactionRef})`,
            changedBy,
          },
        },
      },
      include: {
        items: true,
        payments: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    return { alreadyProcessed: false, order: updatedOrder };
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
          data: { stock: { increment: item.quantity } },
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
