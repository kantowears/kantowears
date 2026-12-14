export type ProductCategory =
  | "ALL"
  | "OUTERWEAR"
  | "TOPS"
  | "BOTTOMS"
  | "ACCESSORIES";

export type SizeOption = "S" | "M" | "L" | "XL";

export type ProductBadge = "NEW DROP" | "ARCHIVE" | "LOW STOCK" | "LIMITED";

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, "ALL">;
  price: number;
  originalPrice?: number;
  badge?: ProductBadge;
  colorway: string;
  image: string;
  sizes: SizeOption[];
  description: string;
  details: string[];
  featured?: boolean;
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
}
