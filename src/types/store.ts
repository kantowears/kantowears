export type ProductCategory = string;

export type SizeOption = "S" | "M" | "L" | "XL" | "XXL" | "ONE SIZE" | (string & {});

export type ProductBadge = "NEW DROP" | "ARCHIVE" | "LOW STOCK" | "LIMITED";

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  badge?: ProductBadge;
  colorway: string;
  image: string;
  images?: string[];
  sizes: SizeOption[];
  description: string;
  details: string[];
  featured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  totalStock?: number;
  variationStock?: Record<string, { id: string; stock: number }>;
}

export interface CartItem {
  product: Product;
  size: SizeOption;
  quantity: number;
}

export interface HeroSlide {
  index: string;
  collection: string;
  headline: string;
  subcopy: string;
  ctaLabel: string;
  targetCategory: ProductCategory;
  image: string;
  destinationUrl?: string;
}
