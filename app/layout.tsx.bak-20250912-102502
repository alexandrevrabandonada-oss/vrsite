import "./globals.css";
import type { Viewport } from "next";
import TopBar from "@/src/components/TopBar";
import type { Metadata } from "next";
import Script from "next/script";

export const viewport: Viewport = { themeColor: "#111827" };

import TabBar from "@/src/components/TabBar";
import CaptureModal from "@/src/components/CaptureModal";

export const metadata: Metadata = {
  title: "VR Abandonada",
  description: "Volta Redonda Abandonada — notícia, humor, jogos e ação.",
  
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="vr-page">
    <TopBar />
        <header className="w-full border-b border-neutral-900">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <a href="/" className="text-xl font-bold tracking-wide">
              VOLTA REDONDA <span className="text-yellow-400">ABANDONADA</span>
            </a>
          </div>
        </header>

        <main className="min-h-[60vh] max-w-6xl mx-auto px-4 py-6">
          {children}
        </main>

        <TabBar />
        <CaptureModal />

        {/* Ex.: espaço para scripts analíticos no futuro */}
        {/* <Script src="..." strategy="afterInteractive" /> */}
      </body>
    </html>
  );
}