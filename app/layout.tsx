import type { Metadata } from "next";
import { Fraunces, Archivo } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const grotesk = Archivo({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AGUAVIDA — Tequila, Reimagined",
  description:
    "Aguavida is a contemporary tequila house. Agave, earth, fire and time — bottled as four expressions. An immersive brand experience.",
  keywords: ["tequila", "aguavida", "blanco", "reposado", "anejo", "agave", "luxury spirits"],
  openGraph: {
    title: "AGUAVIDA — Tequila, Reimagined",
    description: "A cinematic brand experience. Four expressions. One agave.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${grotesk.variable} h-full`}>
      <body className="bg-ivory text-ink antialiased">{children}</body>
    </html>
  );
}
