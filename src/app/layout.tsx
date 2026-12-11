import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TokenWise — LLM Cost Optimization",
    template: "%s | TokenWise",
  },
  description:
    "Deterministic LLM cost optimization and workload intelligence by Meterline.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-[#060b18] text-slate-50 antialiased">
        {children}
      </body>
    </html>
  );
}
