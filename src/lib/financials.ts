export interface FinancialOrderInput {
  id: string;
  orderReference: string;
  totalAmount: number;
  subtotal: number;
  transportCharge: number;
  totalCost: number;
  grossProfit: number;
  gatewayFee: number;
  status: string;
  paymentStatus: string;
  country: string;
  createdAt: string | Date;
  items: Array<{
    productId: string | null;
    productName: string;
    sku: string;
    size: string;
    colorway: string;
    quantity: number;
    unitPrice: number;
    unitCost: number;
    lineTotal: number;
    lineCost: number;
    grossProfit: number;
  }>;
}

export interface FinancialExpenseInput {
  id: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string | Date;
}

export interface FinancialRefundInput {
  id: string;
  orderId: string;
  amount: number;
  refundedAt: string | Date;
}

export interface FinancialSettlementInput {
  id: string;
  gateway: string;
  grossAmount: number;
  gatewayFees: number;
  settledAmount: number;
  status: string;
  settledAt: string | Date;
}

export interface InvestorFinancialReport {
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossProfitMarginPct: number;
  gatewayFees: number;
  operatingExpensesTotal: number;
  expensesByCategory: Record<string, number>;
  netOperatingProfit: number;
  netProfitMarginPct: number;
  verifiedOrderCount: number;
  totalUnitsSold: number;
  costPerOutfit: number;
  averageOrderValue: number;
  refundCount: number;
  refundedAmount: number;
  refundRatePct: number;
  inventoryValue: number;
  inventoryUnitsRemaining: number;
  inventoryTurnover: number;
  totalSettledToBank: number;
  pendingSettlementAmount: number;
  dailyRevenue: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  salesByProduct: Array<{
    key: string;
    name: string;
    units: number;
    revenue: number;
    cost: number;
    grossProfit: number;
    marginPct: number;
  }>;
  salesBySize: Array<{
    size: string;
    units: number;
    revenue: number;
    grossProfit: number;
  }>;
  salesByColor: Array<{
    color: string;
    units: number;
    revenue: number;
    grossProfit: number;
  }>;
  salesByCountry: Array<{
    country: string;
    orders: number;
    units: number;
    revenue: number;
  }>;
  salesByMonth: Array<{
    month: string;
    orders: number;
    units: number;
    revenue: number;
    cogs: number;
    grossProfit: number;
  }>;
}

export function computeGrossProfitMarginPct(
  revenue: number,
  cogs: number
): number {
  if (revenue <= 0) return 0;
  return Number((((revenue - cogs) / revenue) * 100).toFixed(2));
}

export function computeInvestorReport(params: {
  orders: FinancialOrderInput[];
  expenses: FinancialExpenseInput[];
  refunds: FinancialRefundInput[];
  settlements: FinancialSettlementInput[];
  inventoryValue: number;
  inventoryUnitsRemaining: number;
  now?: Date;
}): InvestorFinancialReport {
  const {
    orders,
    expenses,
    refunds,
    settlements,
    inventoryValue,
    inventoryUnitsRemaining,
    now = new Date(),
  } = params;

  const verifiedOrders = orders.filter(
    (o) =>
      o.paymentStatus === "PAID" &&
      o.status !== "CANCELLED" &&
      o.status !== "REFUNDED"
  );

  const revenue = Number(
    verifiedOrders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)
  );

  let cogs = 0;
  let totalUnitsSold = 0;
  for (const o of verifiedOrders) {
    const orderCostFromItems = o.items.reduce((s, i) => s + i.lineCost, 0);
    cogs += o.totalCost > 0 ? o.totalCost : orderCostFromItems;
    totalUnitsSold += o.items.reduce((s, i) => s + i.quantity, 0);
  }
  cogs = Number(cogs.toFixed(2));

  const grossProfit = Number((revenue - cogs).toFixed(2));
  const grossProfitMarginPct = computeGrossProfitMarginPct(revenue, cogs);

  const gatewayFees = Number(
    verifiedOrders.reduce((sum, o) => sum + o.gatewayFee, 0).toFixed(2)
  );

  const expensesByCategory: Record<string, number> = {};
  let operatingExpensesTotal = 0;
  for (const exp of expenses) {
    const cat = exp.category.toUpperCase();
    expensesByCategory[cat] = Number(
      ((expensesByCategory[cat] || 0) + exp.amount).toFixed(2)
    );
    operatingExpensesTotal += exp.amount;
  }
  operatingExpensesTotal = Number(operatingExpensesTotal.toFixed(2));

  const netOperatingProfit = Number(
    (grossProfit - gatewayFees - operatingExpensesTotal).toFixed(2)
  );
  const netProfitMarginPct =
    revenue > 0
      ? Number(((netOperatingProfit / revenue) * 100).toFixed(2))
      : 0;

  const verifiedOrderCount = verifiedOrders.length;
  const costPerOutfit =
    totalUnitsSold > 0 ? Number((cogs / totalUnitsSold).toFixed(2)) : 0;
  const averageOrderValue =
    verifiedOrderCount > 0
      ? Number((revenue / verifiedOrderCount).toFixed(2))
      : 0;

  const refundedOrdersCount = orders.filter(
    (o) => o.status === "REFUNDED"
  ).length;
  const refundCount = Math.max(refunds.length, refundedOrdersCount);
  const refundedAmount = Number(
    refunds.reduce((s, r) => s + r.amount, 0).toFixed(2)
  );
  const totalPaidOrRefundedOrders = verifiedOrderCount + refundedOrdersCount;
  const refundRatePct =
    totalPaidOrRefundedOrders > 0
      ? Number(((refundCount / totalPaidOrRefundedOrders) * 100).toFixed(2))
      : 0;

  const inventoryTurnover =
    inventoryValue > 0 ? Number((cogs / inventoryValue).toFixed(2)) : 0;

  const totalSettledToBank = Number(
    settlements
      .filter((s) => s.status === "SETTLED")
      .reduce((sum, s) => sum + s.settledAmount, 0)
      .toFixed(2)
  );
  const netCustomerPaymentsAfterFees = Number(
    (revenue - gatewayFees).toFixed(2)
  );
  const pendingSettlementAmount = Math.max(
    0,
    Number((netCustomerPaymentsAfterFees - totalSettledToBank).toFixed(2))
  );

  // Daily / Weekly / Monthly snapshots
  const todayStr = now.toDateString();
  const nowMs = now.getTime();
  const dailyRevenue = Number(
    verifiedOrders
      .filter((o) => new Date(o.createdAt).toDateString() === todayStr)
      .reduce((s, o) => s + o.totalAmount, 0)
      .toFixed(2)
  );
  const weeklyRevenue = Number(
    verifiedOrders
      .filter((o) => nowMs - new Date(o.createdAt).getTime() <= 7 * 86400000)
      .reduce((s, o) => s + o.totalAmount, 0)
      .toFixed(2)
  );
  const monthlyRevenue = Number(
    verifiedOrders
      .filter((o) => nowMs - new Date(o.createdAt).getTime() <= 30 * 86400000)
      .reduce((s, o) => s + o.totalAmount, 0)
      .toFixed(2)
  );

  // Breakdowns
  const productMap = new Map<
    string,
    { key: string; name: string; units: number; revenue: number; cost: number }
  >();
  const sizeMap = new Map<
    string,
    { size: string; units: number; revenue: number; grossProfit: number }
  >();
  const colorMap = new Map<
    string,
    { color: string; units: number; revenue: number; grossProfit: number }
  >();
  const countryMap = new Map<
    string,
    { country: string; orders: number; units: number; revenue: number }
  >();
  const monthMap = new Map<
    string,
    {
      month: string;
      orders: number;
      units: number;
      revenue: number;
      cogs: number;
      grossProfit: number;
    }
  >();

  for (const o of verifiedOrders) {
    const country = (o.country || "NG").toUpperCase();
    const cEntry = countryMap.get(country) || {
      country,
      orders: 0,
      units: 0,
      revenue: 0,
    };
    cEntry.orders += 1;
    cEntry.revenue += o.totalAmount;

    const monthKey = new Date(o.createdAt).toISOString().slice(0, 7);
    const mEntry = monthMap.get(monthKey) || {
      month: monthKey,
      orders: 0,
      units: 0,
      revenue: 0,
      cogs: 0,
      grossProfit: 0,
    };
    mEntry.orders += 1;
    mEntry.revenue += o.totalAmount;

    for (const item of o.items) {
      cEntry.units += item.quantity;
      mEntry.units += item.quantity;
      mEntry.cogs += item.lineCost;

      const pKey = item.productId || item.productName;
      const pEntry = productMap.get(pKey) || {
        key: pKey,
        name: item.productName,
        units: 0,
        revenue: 0,
        cost: 0,
      };
      pEntry.units += item.quantity;
      pEntry.revenue += item.lineTotal;
      pEntry.cost += item.lineCost;
      productMap.set(pKey, pEntry);

      const sKey = item.size.toUpperCase();
      const sEntry = sizeMap.get(sKey) || {
        size: sKey,
        units: 0,
        revenue: 0,
        grossProfit: 0,
      };
      sEntry.units += item.quantity;
      sEntry.revenue += item.lineTotal;
      sEntry.grossProfit += item.lineTotal - item.lineCost;
      sizeMap.set(sKey, sEntry);

      const colKey = item.colorway || "Default";
      const colEntry = colorMap.get(colKey) || {
        color: colKey,
        units: 0,
        revenue: 0,
        grossProfit: 0,
      };
      colEntry.units += item.quantity;
      colEntry.revenue += item.lineTotal;
      colEntry.grossProfit += item.lineTotal - item.lineCost;
      colorMap.set(colKey, colEntry);
    }

    mEntry.grossProfit = mEntry.revenue - mEntry.cogs;
    countryMap.set(country, cEntry);
    monthMap.set(monthKey, mEntry);
  }

  const salesByProduct = Array.from(productMap.values())
    .map((p) => {
      const gp = Number((p.revenue - p.cost).toFixed(2));
      return {
        ...p,
        revenue: Number(p.revenue.toFixed(2)),
        cost: Number(p.cost.toFixed(2)),
        grossProfit: gp,
        marginPct: computeGrossProfitMarginPct(p.revenue, p.cost),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const salesBySize = Array.from(sizeMap.values()).sort(
    (a, b) => b.units - a.units
  );
  const salesByColor = Array.from(colorMap.values()).sort(
    (a, b) => b.units - a.units
  );
  const salesByCountry = Array.from(countryMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );
  const salesByMonth = Array.from(monthMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  return {
    revenue,
    cogs,
    grossProfit,
    grossProfitMarginPct,
    gatewayFees,
    operatingExpensesTotal,
    expensesByCategory,
    netOperatingProfit,
    netProfitMarginPct,
    verifiedOrderCount,
    totalUnitsSold,
    costPerOutfit,
    averageOrderValue,
    refundCount,
    refundedAmount,
    refundRatePct,
    inventoryValue: Number(inventoryValue.toFixed(2)),
    inventoryUnitsRemaining,
    inventoryTurnover,
    totalSettledToBank,
    pendingSettlementAmount,
    dailyRevenue,
    weeklyRevenue,
    monthlyRevenue,
    salesByProduct,
    salesBySize,
    salesByColor,
    salesByCountry,
    salesByMonth,
  };
}
