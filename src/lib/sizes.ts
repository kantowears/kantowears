import { SizeOption } from "@/types/store";

export const SIZE_LABELS: Record<string, string> = {
  S: "Small",
  M: "Medium",
  L: "Large",
  XL: "Extra Large",
  "ONE SIZE": "One Size",
};

/**
 * Returns the full human-readable label for a garment size code (e.g. "M" -> "Medium").
 */
export function getSizeLabel(size: SizeOption | string): string {
  return SIZE_LABELS[size] ?? size;
}

/**
 * Formats a size with both its full name and short code (e.g. "Medium (M)").
 */
export function formatSizeWithCode(size: SizeOption | string): string {
  const label = SIZE_LABELS[size];
  if (!label || size === "ONE SIZE") {
    return label ?? size;
  }
  return `${label} (${size})`;
}
