import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reels • VR Abandonada",
  description: "Reels com navegação por swipe e reprodução automática.",
  alternates: { canonical: "/reels" },
  openGraph: { title: "Reels • VR Abandonada", description: "Reprodução vertical com swipe.", url: "/reels", type: "website" }
};

export default function ReelsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}