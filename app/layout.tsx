import type { Metadata } from "next";
import {
  Instrument_Serif,
  Manrope,
  Cormorant_Garamond,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const spaceMono = Space_Mono({
  variable: "--font-spacemono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Nafa – Ta boutique en ligne",
  description:
    "Crée ta boutique en ligne en 2 minutes et reçois tes commandes sur WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${instrument.variable} ${manrope.variable} ${cormorant.variable} ${spaceMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}