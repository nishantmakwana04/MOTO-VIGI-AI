import type { Metadata } from "next";
import { Outfit, Space_Mono } from "next/font/google";
import "./globals.css";
import TripGuard from "@/components/TripGuard";
import { RiskProvider } from "@/context/RiskContext";

const outfitFont = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
});

const spaceMonoFont = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Driver Risk Intelligence",
  description: "AI-powered real-time fatigue and attention monitoring platform.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfitFont.variable} ${spaceMonoFont.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <RiskProvider>
          {/* Global beforeunload guard — works on every page */}
          <TripGuard />
          {children}
        </RiskProvider>
      </body>
    </html>
  );
}
