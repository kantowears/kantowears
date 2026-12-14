"use client";

import React, { useState } from "react";
import { ProductCategory } from "@/types/store";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { DropTicker } from "./DropTicker";
import { ProductGrid } from "./ProductGrid";
import { LookbookSection } from "./LookbookSection";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { SearchModal } from "./SearchModal";

export function StorefrontClient() {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("ALL");

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Navbar />
      <main className="flex-1">
        <HeroSection onSelectCategory={setActiveCategory} />
        <DropTicker />
        <ProductGrid
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
        <LookbookSection />
      </main>
      <Footer />
      <CartDrawer />
      <SearchModal />
    </div>
  );
}
