"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product, SizeOption } from "@/types/store";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<SizeOption>(
    product.sizes[1] ?? product.sizes[0]
  );

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-8 py-10 lg:py-16">
        {/* Breadcrumb */}
        <nav
          className="mb-8 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#52525B]"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-[#D90429] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/#lineup"
            className="hover:text-[#D90429] transition-colors"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#0B0B0C]">{product.name}</span>
        </nav>

        {/* Product Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Left: Studio Image */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F6] border border-[#E5E5E7]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover object-top"
              />
              {product.badge && (
                <span className="absolute left-4 top-4 bg-[#D90429] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-white">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {/* Right: Details & Purchase Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-[#52525B]">
                <span>{product.sku}</span>
                <span>{product.category}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-[#0B0B0C]">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold text-[#0B0B0C]">
                  ${product.price}
                </span>
                {product.originalPrice && (
                  <span className="font-mono text-sm text-[#52525B] line-through">
                    ${product.originalPrice}
                  </span>
                )}
              </div>

              <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
                Colorway:{" "}
                <span className="text-[#0B0B0C]">{product.colorway}</span>
              </p>

              <div className="my-6 h-[1px] w-full bg-[#E5E5E7]" />

              <p className="text-sm leading-relaxed text-[#52525B]">
                {product.description}
              </p>

              {/* Size Selector */}
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C]">
                    Select Size
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
                    Editorial Boxy Fit
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] border transition-colors ${
                          active
                            ? "border-[#D90429] bg-[#0B0B0C] text-white"
                            : "border-[#E5E5E7] bg-white text-[#0B0B0C] hover:border-[#0B0B0C]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add to Bag CTA */}
              <button
                type="button"
                onClick={() => addItem(product, selectedSize, true)}
                className="mt-6 w-full bg-[#0B0B0C] py-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-[#D90429] transition-colors ease-kanto"
              >
                Add to Bag — ${product.price}
              </button>

              {/* Construction Details */}
              <div className="mt-8 border-t border-[#E5E5E7] pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] mb-3">
                  Construction & Specifications
                </p>
                <ul className="space-y-2 text-xs text-[#52525B]">
                  {product.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 bg-[#D90429] shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        <section className="mt-20 border-t border-[#E5E5E7] pt-14">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em]">
              Complete the Look
            </h2>
            <Link
              href="/#lineup"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#0B0B0C] hover:text-[#D90429]"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
