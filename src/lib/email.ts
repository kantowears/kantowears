export async function sendOrderConfirmationEmail(order: {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  items: Array<{ productName: string; size: string; quantity: number; lineTotal: number }>;
}) {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const subject = `KANTO LUXURY WEARS — Order Confirmed (${order.orderReference})`;
  const summaryLines = order.items
    .map(
      (i) => `- ${i.productName} [${i.size}] x${i.quantity} — $${i.lineTotal.toFixed(2)}`
    )
    .join("\n");

  const text = [
    `Hello ${order.customerName},`,
    ``,
    `Thank you for your order with KANTO LUXURY WEARS.`,
    `Order Reference: ${order.orderReference}`,
    `Total Paid: $${order.totalAmount.toFixed(2)}`,
    ``,
    `Items:`,
    summaryLines,
    ``,
    `Track your order anytime at ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track-order`,
  ].join("\n");

  if (resendKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "KANTO LUXURY WEARS <orders@kantowears.com>",
          to: [order.customerEmail],
          subject,
          text,
        }),
      });
      return { sent: true, provider: "resend" };
    } catch (err) {
      console.error("[EMAIL] Resend failed:", err);
    }
  }

  console.info(`[EMAIL_LOG] To: ${order.customerEmail} | ${subject}\n${text}`);
  return { sent: true, provider: "console" };
}
