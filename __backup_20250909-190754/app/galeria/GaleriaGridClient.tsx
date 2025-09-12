"use client";

import * as React from "react";

type Media = {
  id: string;
  caption?: string;
  media_url: string;
  permalink?: string;
  timestamp?: string;
  media_type?: "IMAGE" | "CAROUSEL_ALBUM" | "VIDEO";
  local?: boolean; // fallback local
};

type Props = {
  initial: Media[];
};

function toAbs(url: string) {
  if (typeof window === "undefined") return url;
  if (/^https?:\/\//i.test(url)) return url;
  return new URL(url, window.location.origin).toString();
}

export default function GaleriaGridClient({ initial }: Props) {
  const [q, setQ] = React.useState("");
  const [onlyVideos, setOnlyVideos] = React.useState(false);
  const [onlyPhotos, setOnlyPhotos] = React.useState(false);
  const [data] = React.useState<Media[]>(initial || []);

  const filtered = React.useMemo(() => {
    const ql = q.trim().toLowerCase();
    return data.filter((m) => {
      const matchQ = ql ? (m.caption || "").toLowerCase().includes(ql) : true;
      const mt = (m.media_type || "IMAGE").toUpperCase();
      const matchV = onlyVideos ? mt === "VIDEO" : true;
      const matchP = onlyPhotos ? mt !== "VIDEO" : true;
      return matchQ && matchV && matchP;
    });
  }, [data, q, onlyVideos, onlyPhotos]);

  const copyLink = async (m: Media) => {
    try {
      const u = toAbs(m.permalink || m.media_url);
      await navigator.clipboard.writeText(u);
      alert("Link copiado!");
    } catch {
      alert("Falha ao copiar link.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por legenda..."
          className="w-full sm:max-w-md border rounded px-3 py-2"
        />
        <div className="flex gap-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyVideos} onChange={(e)=>{setOnlyVideos(e.target.checked); if(e.target.checked) setOnlyPhotos(false)}} />
            Apenas vídeos
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyPhotos} onChange={(e)=>{setOnlyPhotos(e.target.checked); if(e.target.checked) setOnlyVideos(false)}} />
            Apenas fotos
          </label>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <div key={m.id} className="border rounded overflow-hidden flex flex-col">
            <div className="aspect-video bg-gray-50 flex items-center justify-center">
              {m.media_type === "VIDEO" ? (
                <video src={m.media_url} controls className="w-full h-full object-cover" />
              ) : (
                <img src={m.media_url} alt={m.caption || ""} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3 space-y-2">
              <div className="text-xs text-gray-500">
                {(m.timestamp ? new Date(m.timestamp).toLocaleString() : "")}
                {m.local ? " • local" : ""}
              </div>
              <div className="text-sm line-clamp-2">{m.caption || "Sem legenda"}</div>
              <div className="flex gap-2 pt-2">
                {m.permalink ? (
                  <a href={m.permalink} target="_blank" className="px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700">Abrir</a>
                ) : (
                  <a href={m.media_url} target="_blank" className="px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700">Abrir</a>
                )}
                <button onClick={()=>copyLink(m)} className="px-3 py-1.5 rounded border text-sm hover:bg-gray-50">Copiar link</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-gray-600">Nenhum item encontrado.</p>
      )}
    </div>
  );
}
