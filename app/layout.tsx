import type { Metadata, Viewport } from "next";
import { Sora, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono-tech",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Atlas | Money, everywhere",
    template: "%s | Atlas",
  },
  description:
    "A simulated personal finance workspace. Demo data only; no real accounts, payments, trades, or credit decisions.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Atlas Demo",
    title: "Atlas | Money, everywhere",
    description: "A simulated personal finance workspace. No real money is handled.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Atlas | Money, everywhere",
    description: "A simulated personal finance workspace. No real money is handled.",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F4F6F4",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-void text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-void"
        >
          Skip to content
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
