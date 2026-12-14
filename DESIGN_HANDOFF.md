# Kanto Wears — Design & Frontend Handoff (`Crimson Monolith`)

This document is for the partner agent implementing **Authentication**, **Orders/Payments**, and **Backend Persistence**.

---

## 1. Design System Tokens (`src/app/globals.css`)
- **Canvas & Surfaces:**
  - `--kanto-white: #ffffff` (60% primary canvas)
  - `--kanto-alabaster: #f5f5f6` (studio card backdrops)
  - `--kanto-border: #e5e5e7` (1px hairline dividers)
- **Structure & Typography:**
  - `--kanto-black: #0b0b0c` (30% primary ink, dark lookbook band, footer, primary buttons)
  - `--kanto-charcoal: #161618` (dark surface cards)
  - `--kanto-muted: #52525b` (metadata, secondary labels)
- **Accent & Conversion:**
  - `--kanto-crimson: #d90429` (10% active underlines, drop badges, CTA hover, free-shipping bar)
  - `--kanto-crimson-dark: #b00320`
- **Fonts (`src/app/layout.tsx`):**
  - Display: `Syne` (`--font-syne`, `font-display`)
  - Body/UI: `Plus Jakarta Sans` (`--font-jakarta`, `font-sans`)
  - Technical/Meta: `JetBrains Mono` (`--font-mono`, `font-mono`)

---

## 2. Implemented Routes & Components
- **`/` (`src/app/page.tsx` → `StorefrontClient.tsx`)**
  - `Navbar` (`src/components/Navbar.tsx`) — Sticky 64px header with Search, `KANTO WEARS▪` wordmark, Nav links, Auth slot, and Bag counter.
  - `HeroSection` (`src/components/HeroSection.tsx`) — 4-slide interactive hero (`01 / 04`), layered `KANTO WEARS` display typography, crimson pillar, vertical `SCROLL` cue, and category CTA.
  - `DropTicker` (`src/components/DropTicker.tsx`) — Kinetic marquee strip.
  - `ProductGrid` (`src/components/ProductGrid.tsx`) + `ProductCard` (`src/components/ProductCard.tsx`) — Category tabs (`ALL`, `OUTERWEAR`, `TOPS`, `BOTTOMS`, `ACCESSORIES`), price sorting, hover quick-size add (`S M L XL`).
  - `LookbookSection` (`src/components/LookbookSection.tsx`) — Full-bleed `#0B0B0C` editorial split with "Featured in This Frame" links.
  - `Footer` (`src/components/Footer.tsx`) — Newsletter signup + oversized ghosted watermark.
- **`/product/[slug]` (`src/app/product/[slug]/page.tsx`)** — Full PDP with size selector, construction specs, Add to Bag, and related pieces.
- **`/auth` (`src/app/auth/page.tsx`)** — Sign In / Register UI shell.
- **`/checkout` (`src/app/checkout/page.tsx`)** — Shipping form + live `CartContext` order summary shell.

---

## 3. Integration Hooks for the Auth & Backend Agent
1. **Navbar Auth State (`src/components/Navbar.tsx`)**
   - `NavbarProps` accepts `userLabel?: string | null` and `onAuthClick?: () => void`.
   - Default falls back to `<Link href="/auth">Sign In</Link>`. Wire your session hook (e.g., NextAuth/Supabase/Auth0) into `Navbar` or `StorefrontClient`.
2. **Auth Page (`src/app/auth/page.tsx`)**
   - Replace the local `handleSubmit` state with your real `signIn` / `signUp` actions and redirect back to `/` or `/checkout`.
3. **Checkout (`src/app/checkout/page.tsx` & `src/components/CartDrawer.tsx`)**
   - `CartDrawer` accepts `onCheckout?: () => void` or routes to `/checkout`.
   - `CartContext` (`src/context/CartContext.tsx`) persists `items` in `localStorage` (`kanto_wears_bag_v1`). Sync with DB/Stripe in `handlePlaceOrder`.
