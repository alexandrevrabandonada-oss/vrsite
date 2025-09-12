"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * FloatingReelsLink
 * - Botão flutuante para acessar /reels de qualquer página
 * - Não interfere no layout atual (apenas posiciona no canto inferior direito)
 */
export default function FloatingReelsLink() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50">
      <Link
        href="/reels"
        className="px-4 py-2 rounded-full bg-emerald-500 text-white font-semibold shadow-lg hover:opacity-90 transition"
        prefetch={false}
        aria-label="Abrir feed de vídeos (estilo Reels)"
      >
        ▶ Reels
      </Link>
    </div>
  );
}
