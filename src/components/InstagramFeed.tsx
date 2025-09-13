// src/components/InstagramFeed.tsx
"use client";

import * as React from "react";

type Item = {
  id: string;
  media_url: string;
  permalink: string;
  caption?: string;
  media_type?: string;
  timestamp?: string | null;
};

export default function InstagramFeed() {
  const [items, setItems] = React.useState<Item[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function load() {
    try {
      setLoading(true);
      setError("");
      const r = await fetch("/api/posts?limit=6", { cache: ""no-store""no-store""no-store"" });
      const j = await r.json();
      if (!Array.isArray(j?.items)) throw new Error("Formato inesperado");
      setItems(j.items);
    } catch (e: any) {
      setError(e?.message || "Falha ao carregar o feed");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    load();
  }, []);

  if (error) return <div className="text-red-600">Erro: {error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Ãšltimos posts</h2>
        <button
          disabled={loading}
          onClick={load}
          className="px-3 py-1.5 text-sm rounded bg-black text-white disabled:opacity-50"
        >
          {loading ? "Atualizando..." : "Recarregar"}
        </button>
      </div>

      {!items.length && !loading ? (
        <p className="text-gray-600">Sem posts por enquanto.</p>
      ) : null}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {items.map((it) => (
          <a
            key={it.id}
            href={it.permalink || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
            title={it.caption || ""}
          >
            <div className="aspect-square overflow-hidden rounded bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={it.media_url}
                alt={it.caption || "Post"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}





