import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import "./globals.css";
import ThemeProviderC from "@/providers/ThemeProviderC";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Sidekick Tracker",
  description: "Track Gmail email opens with Sidekick Tracker.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProviderC>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProviderC>
      </body>
    </html>
  );
}
