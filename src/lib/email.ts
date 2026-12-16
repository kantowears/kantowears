async function dispatchEmail(to: string, subject: string, text: string) {
  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (resendKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.EMAIL_FROM ||
            "KANTO LUXURY WEARS <orders@kantoluxuryfashion.shop>",
          to: [to],
          subject,
          text,
        }),
      });
      return { sent: true, provider: "resend" as const };
    } catch (err) {
      console.error("[EMAIL] Resend failed:", err);
    }
  }

  console.info(`[EMAIL_LOG] To: ${to} | ${subject}\n${text}`);
  return { sent: true, provider: "console" as const };
}

export async function sendOrderConfirmationEmail(order: {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  busParkName?: string | null;
  busParkAddress?: string | null;
  busParkInstructions?: string | null;
  items: Array<{
    productName: string;
    size: string;
    colorway?: string;
    quantity: number;
    lineTotal: number;
  }>;
}) {
  const subject = `KANTO LUXURY WEARS — Order Confirmed (${order.orderReference})`;
  const summaryLines = order.items
    .map(
      (i) =>
        `- ${i.productName} [${i.size}${i.colorway ? ` / ${i.colorway}` : ""}] x${i.quantity} — $${i.lineTotal.toFixed(2)}`
    )
    .join("\n");

  const parkLines = order.busParkName
    ? [
        ``,
        `Selected Pickup Bus Park: ${order.busParkName}`,
        order.busParkAddress ? `Bus Park Address: ${order.busParkAddress}` : "",
        order.busParkInstructions
          ? `Collection Instructions: ${order.busParkInstructions}`
          : "",
      ].filter(Boolean)
    : [];

  const text = [
    `Hello ${order.customerName},`,
    ``,
    `Thank you for your order with KANTO LUXURY WEARS.`,
    `Order Reference: ${order.orderReference}`,
    `Total Amount: $${order.totalAmount.toFixed(2)}`,
    ...parkLines,
    ``,
    `Items:`,
    summaryLines,
    ``,
    `Track your order anytime at ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track-order`,
  ].join("\n");

  return dispatchEmail(order.customerEmail, subject, text);
}

export async function sendOrderDispatchedEmail(order: {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  busParkName?: string | null;
  busParkAddress?: string | null;
  busParkInstructions?: string | null;
  dispatchDate?: Date | string | null;
  transportCompany?: string | null;
  waybillReference?: string | null;
}) {
  const subject = `KANTO LUXURY WEARS — Order Dispatched to Bus Park (${order.orderReference})`;
  const dispatchDateStr = order.dispatchDate
    ? new Date(order.dispatchDate).toLocaleDateString()
    : new Date().toLocaleDateString();

  const text = [
    `Hello ${order.customerName},`,
    ``,
    `Your KANTO LUXURY WEARS order (${order.orderReference}) has been dispatched to your selected bus park.`,
    ``,
    `Pickup Location: ${order.busParkName || "Selected Bus Park"}`,
    order.busParkAddress ? `Address: ${order.busParkAddress}` : "",
    `Dispatch Date: ${dispatchDateStr}`,
    order.transportCompany ? `Transport Company: ${order.transportCompany}` : "",
    order.waybillReference ? `Waybill / Receipt Ref: ${order.waybillReference}` : "",
    order.busParkInstructions
      ? `Pickup Instructions: ${order.busParkInstructions}`
      : "",
    ``,
    `We will notify you again as soon as your package is ready for collection.`,
    `Track your order at ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track-order`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  return dispatchEmail(order.customerEmail, subject, text);
}

export async function sendOrderReadyForPickupEmail(order: {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  busParkName?: string | null;
  busParkAddress?: string | null;
  busParkContact?: string | null;
  busParkInstructions?: string | null;
  waybillReference?: string | null;
}) {
  const subject = `KANTO LUXURY WEARS — Ready for Pickup (${order.orderReference})`;

  const text = [
    `Hello ${order.customerName},`,
    ``,
    `Great news! Your order (${order.orderReference}) is now READY FOR PICKUP.`,
    ``,
    `Pickup Bus Park: ${order.busParkName || "Selected Bus Park"}`,
    order.busParkAddress ? `Address: ${order.busParkAddress}` : "",
    order.busParkContact ? `Park Contact: ${order.busParkContact}` : "",
    order.waybillReference ? `Waybill / Receipt Ref: ${order.waybillReference}` : "",
    ``,
    `How to Collect:`,
    order.busParkInstructions ||
      "Present your Order Reference and a valid ID at the bus park collection desk.",
    ``,
    `Track your order at ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track-order`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  return dispatchEmail(order.customerEmail, subject, text);
}

export async function sendAdminPaymentNotificationEmail(params: {
  orderReference: string;
  paymentReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  amountNgn: number;
  stockConflict?: boolean;
  conflictItems?: string[];
}) {
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    "support@kantoluxuryfashion.shop";

  const subject = params.stockConflict
    ? `[URGENT] STOCK CONFLICT on Paid Order (${params.orderReference})`
    : `KANTO ADMIN — Payment Verified (${params.orderReference})`;

  const text = [
    params.stockConflict
      ? `ACTION REQUIRED: Payment was verified on Paystack, but one or more items are out of stock.`
      : `A new Paystack payment has been verified and processed.`,
    ``,
    `Order Reference: ${params.orderReference}`,
    `Paystack Reference: ${params.paymentReference}`,
    `Amount Paid: ₦${params.amountNgn.toLocaleString("en-NG")}`,
    `Customer: ${params.customerName} (${params.customerEmail} / ${params.customerPhone})`,
    ...(params.stockConflict && params.conflictItems?.length
      ? [``, `Insufficient Stock Items:`, ...params.conflictItems.map((i) => `- ${i}`)]
      : []),
    ``,
    `Review in Admin Dashboard: ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/orders`,
  ].join("\n");

  return dispatchEmail(adminEmail, subject, text);
}
