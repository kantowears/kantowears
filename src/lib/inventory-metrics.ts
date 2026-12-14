export type VariationStockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export function getVariationStatus(
  stock: number,
  threshold = 10
): VariationStockStatus {
  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= threshold) return "LOW_STOCK";
  return "IN_STOCK";
}

export function getProductInventoryStatus(
  variations: Array<{ stock: number; lowStockThreshold?: number }>,
  defaultThreshold = 10
): VariationStockStatus {
  if (variations.length === 0) return "OUT_OF_STOCK";
  const allZero = variations.every((v) => v.stock <= 0);
  if (allZero) return "OUT_OF_STOCK";

  const hasLowOrZero = variations.some((v) => {
    const threshold = v.lowStockThreshold ?? defaultThreshold;
    return v.stock > 0 && v.stock <= threshold;
  });
  if (hasLowOrZero) return "LOW_STOCK";

  return "IN_STOCK";
}
