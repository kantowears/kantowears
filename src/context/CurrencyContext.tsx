"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  type CurrencyCode,
  convertFromUsd,
  detectCurrencyFromClient,
  formatMoney,
} from "@/lib/currency";

const STORAGE_KEY = "kanto_currency_v1";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  convertPrice: (usdAmount: number) => number;
  formatPrice: (usdAmount: number) => string;
  formatPriceDetailed: (usdAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");

  useEffect(() => {
    let cancelled = false;

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "NGN" || saved === "USD") {
        setCurrencyState(saved);
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    fetch("/api/geo", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { currency?: CurrencyCode | null } | null) => {
        if (cancelled) return;
        if (data?.currency === "NGN" || data?.currency === "USD") {
          setCurrencyState(data.currency);
        } else {
          setCurrencyState(detectCurrencyFromClient());
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCurrencyState(detectCurrencyFromClient());
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const convertPrice = useCallback(
    (usdAmount: number) => convertFromUsd(usdAmount, currency),
    [currency]
  );

  const formatPrice = useCallback(
    (usdAmount: number) => formatMoney(usdAmount, currency),
    [currency]
  );

  const formatPriceDetailed = useCallback(
    (usdAmount: number) =>
      formatMoney(usdAmount, currency, { showDecimals: true }),
    [currency]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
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
