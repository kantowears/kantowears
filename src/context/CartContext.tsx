"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem, Product, SizeOption } from "@/types/store";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  isSearchOpen: boolean;
  totalItems: number;
  subtotal: number;
  freeShippingThreshold: number;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (product: Product, size: SizeOption, openDrawer?: boolean) => void;
  removeItem: (productId: string, size: SizeOption) => void;
  updateQuantity: (productId: string, size: SizeOption, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "kanto_wears_bag_v1";
const FREE_SHIPPING_THRESHOLD = 120;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const addItem = useCallback(
    (product: Product, size: SizeOption, openDrawer = true) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (entry) => entry.product.id === product.id && entry.size === size
        );
        if (existingIndex >= 0) {
          return prev.map((entry, idx) =>
            idx === existingIndex
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry
          );
        }
        return [...prev, { product, size, quantity: 1 }];
      });
      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const removeItem = useCallback((productId: string, size: SizeOption) => {
    setItems((prev) =>
      prev.filter(
        (entry) => !(entry.product.id === productId && entry.size === size)
      )
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: SizeOption, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productId, size);
        return;
      }
      setItems((prev) =>
        prev.map((entry) =>
          entry.product.id === productId && entry.size === size
            ? { ...entry, quantity }
            : entry
        )
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      isSearchOpen,
      totalItems,
      subtotal,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      isOpen,
      isSearchOpen,
      totalItems,
      subtotal,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
