import { describe, expect, it } from "vitest";
import {
  getProductInventoryStatus,
  getVariationStatus,
} from "../inventory-metrics";

describe("Inventory metrics and thresholds", () => {
  it("classifies variation stock using default threshold of 10", () => {
    expect(getVariationStatus(0)).toBe("OUT_OF_STOCK");
    expect(getVariationStatus(1)).toBe("LOW_STOCK");
    expect(getVariationStatus(10)).toBe("LOW_STOCK");
    expect(getVariationStatus(11)).toBe("IN_STOCK");
  });

  it("marks product low-stock when at least one variation is low", () => {
    const status = getProductInventoryStatus([
      { stock: 15, lowStockThreshold: 10 },
      { stock: 4, lowStockThreshold: 10 },
      { stock: 0, lowStockThreshold: 10 },
    ]);
    expect(status).toBe("LOW_STOCK");
  });

  it("marks product out-of-stock only when all variations have 0 units", () => {
    expect(
      getProductInventoryStatus([
        { stock: 0, lowStockThreshold: 10 },
        { stock: 0, lowStockThreshold: 10 },
      ])
    ).toBe("OUT_OF_STOCK");
    expect(
      getProductInventoryStatus([
        { stock: 0, lowStockThreshold: 10 },
        { stock: 12, lowStockThreshold: 10 },
      ])
    ).toBe("IN_STOCK");
  });
});
