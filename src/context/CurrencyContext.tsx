"use client";

import React, { createContext, useCallback, useContext } from "react";
import { type CurrencyCode, formatNgn } from "@/lib/currency";

interface CurrencyContextValue {
  currency: CurrencyCode;
  convertPrice: (amount: number) => number;
  formatPrice: (amount: number) => string;
  formatPriceDetailed: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const currency: CurrencyCode = "NGN";

  const convertPrice = useCallback((amount: number) => amount, []);

  const formatPrice = useCallback(
    (amount: number) => formatNgn(amount),
    []
  );

  const formatPriceDetailed = useCallback(
    (amount: number) => formatNgn(amount, { showDecimals: true }),
    []
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        convertPrice,
        formatPrice,
        formatPriceDetailed,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
