import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import {
  BUSINESS_CONFIG,
  MAX_STAMPS,
  MID_MILESTONE_STAMP,
} from "@/lib/config";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BUSINESS_CONFIG.name} — Club de Fidelidad`,
  description: `Junta ${MAX_STAMPS} sellos en ${BUSINESS_CONFIG.name}: ${BUSINESS_CONFIG.midReward} al ${MID_MILESTONE_STAMP}° sello y ${BUSINESS_CONFIG.finalReward} al completar los ${MAX_STAMPS}.`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: `${BUSINESS_CONFIG.name}`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050507",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-sans antialiased bg-brand-bg text-brand-text min-h-[100dvh] selection:bg-brand-accent selection:text-white">
        {children}
      </body>
    </html>
  );
}
