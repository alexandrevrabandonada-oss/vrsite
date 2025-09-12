"use client";
import * as React from "react";

export default function ReelsLink() {
  const show = (process.env.NEXT_PUBLIC_SHOW_REELS_LINK ?? "true") !== "false";
  if (!show) return null;

  return (
    <a
      href="/reels"
      className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-full bg-yellow-300 text-black font-medium shadow hover:opacity-90 transition"
      aria-label="Abrir Reels"
    >
      Reels ▶
    </a>
  );
}