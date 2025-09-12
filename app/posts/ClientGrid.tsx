"use client";

import * as React from "react";
import Link from "next/link";
import { getBaseUrl } from "@/src/lib/http";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
};

type ApiResponse = {
  items: IGItem[];
  paging?: { cursors?: { after?: string } };
};

export default function ClientGrid({ initialItems, initialAfter }: { initialItems: IGItem[]; initialAfter?: string }) {
  const [items, setItems] = React.useState<IGItem[]>(initialItems || []);
  const [after, setAfter] = React.useState<string | undefined>(initialAfter || undefined);
  const [loading, setLoading] = React.useState(false);

  async function loadMore() {
    if (loading || !after) return;
    setLoading(true);
    try {
      const base = getBaseUrl();
      const url = new URL(`${base}/api/instagram`);
      url.searchParams.set("limit", "12");
      if (after) url.searchParams.set("after", after);
      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = (await res.json()) as ApiResponse;
      const nextItems = Array.isArray(data?.items) ? data.items : [];
      setItems(prev => [...prev, ...nextItems]);
      setAfter(data?.paging?.cursors?.after);
    } catch {
      // mantém estado atual
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {items.length === 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-lg bg-neutral-200/10 animate-pulse" />
          ))}
          <p className="col-span-full text-sm text-gray-500">
            Não consegui carregar agora. Tente novamente em instantes.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {items.map((it) => {
              const img = it.media_type === "VIDEO" ? (it.thumbnail_url || it.media_url) : it.media_url;
              return (
                <Link
                  key={it.id}
                  href={`/posts/${it.id}`}
                  className="group block focus:outline-none"
                >
                  <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-800 bg-black">
                    <img
                      src={img}
                      alt={it.caption || "Post"}
                      className="h-full w-full object-cover group-hover:opacity-90 transition"
                      loading="lazy"
                    />
                    {it.media_type === "VIDEO" && (
                      <span className="absolute bottom-2 right-2 text-xs bg-black/70 px-2 py-0.5 rounded">
                        vídeo
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="flex justify-center mt-6">
            <button
              onClick={loadMore}
              disabled={loading || !after}
              className="px-4 py-2 rounded-md border border-neutral-700 hover:bg-neutral-800 disabled:opacity-50"
            >
              {loading ? "Carregando..." : after ? "Carregar mais" : "Fim ✨"}
            </button>
          </div>
        </>
      )}
    </>
  );
}