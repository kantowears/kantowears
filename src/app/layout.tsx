import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { PwaManager } from "@/components/PwaManager";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { SplashScreen } from "@/components/SplashScreen";
import { JsonLd } from "@/components/JsonLd";
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  getSiteUrl,
} from "@/lib/seo";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#D90429",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "KANTO WEARS — Crimson Monolith | Architectural Luxury Streetwear",
    template: "%s | KANTO WEARS",
  },
  description:
    "KANTO LUXURY WEARS. Cut in red, black, and white. Shop limited-run outerwear, Cuban wear, vintage shirting, and precision-tailored trousers.",
  keywords: [
    "KANTO WEARS",
    "KANTO LUXURY WEARS",
    "architectural streetwear",
    "luxury menswear",
    "Cuban wear",
    "vintage shirting",
    "Lagos fashion studio",
    "limited-run outerwear",
  ],
  authors: [{ name: "KANTO LUXURY WEARS" }],
  creator: "KANTO LUXURY WEARS",
  publisher: "KANTO LUXURY WEARS",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "KANTO LUXURY WEARS",
    title: "KANTO WEARS — Crimson Monolith | Architectural Luxury Streetwear",
    description:
      "Cut in red, black, and white. Shop limited-run outerwear, Cuban wear, structured shirting, and tailored trousers.",
    url: "/",
    images: [
      {
        url: "/images/catalogue/kanto-burgundy-knit-cuban.jpg",
        width: 1200,
        height: 630,
        alt: "KANTO LUXURY WEARS — Top Collections",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KANTO WEARS — Crimson Monolith | Architectural Luxury Streetwear",
    description:
      "Cut in red, black, and white. Shop limited-run outerwear, Cuban wear, structured shirting, and tailored trousers.",
    images: ["/images/catalogue/kanto-burgundy-knit-cuban.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "KANTO WEARS",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const orgSchema = buildOrganizationSchema();
  const siteSchema = buildWebSiteSchema();

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0B0B0C] selection:bg-[#D90429] selection:text-white">
        <SplashScreen />
        <JsonLd data={[orgSchema, siteSchema]} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#0B0B0C] focus:px-4 focus:py-2.5 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.14em] focus:text-white"
        >
          Skip to main content
        </a>
        <CurrencyProvider>
          <CartProvider>{children}</CartProvider>
        </CurrencyProvider>
        <CookieConsentBanner />
        <PwaManager />
      </body>
    </html>
  );
}
