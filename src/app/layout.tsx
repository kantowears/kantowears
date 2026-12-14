import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { PwaManager } from "@/components/PwaManager";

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
  title: "KANTO WEARS — Crimson Monolith | Architectural Street-Editorial",
  description:
    "Kanto Wears. Cut in red, black, and white. Shop limited-run outerwear, structured shirting, and technical streetwear.",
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
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0B0B0C] selection:bg-[#D90429] selection:text-white">
        <CartProvider>{children}</CartProvider>
        <PwaManager />
      </body>
    </html>
  );
}
