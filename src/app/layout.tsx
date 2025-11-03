import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Advanced AMD System | Intelligent Call Detection",
  description: "Advanced Answering Machine Detection system with multi-strategy AI for outbound call management. Detect humans vs. machines in real-time with >90% accuracy.",
  keywords: ["AMD", "answering machine detection", "Twilio", "call automation", "AI detection"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
