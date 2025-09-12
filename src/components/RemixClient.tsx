"use client";

import * as React from "react";

type Props = {
  slug: string;
  title?: string;
  summary?: string;
  region?: string;
  url?: string;
};

export default function RemixClient({ slug, title = "", summary = "", region = "Volta Redonda", url = "" }: Props) {
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [err, setErr] = React.useState<string>("");

  async function run() {
    setLoading(true); setErr(""); setData(null);
    try {
      const res = await fetch("/api/remix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ slug, title, summary, region, url }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || "Erro");
      setData(j.data);
    } catch (e: any) {
      setErr(e?.message || "Falhou");
    } finally {
      setLoading(false);
    }
  }

  async function copy(txt: string) {
    try { await navigator.clipboard.writeText(txt); alert("Copiado!"); }
    catch { alert("Não deu para copiar."); }
  }

  return (
    <div className="mt-6 border rounded p-4 bg-white">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Remix criativo</h2>
        <button
          onClick={run}
          disabled={loading}
          className="px-3 py-1.5 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Gerando..." : "Gerar variações"}
        </button>
      </div>

      {err ? <p className="text-red-600 mt-2">{err}</p> : null}

      {data ? (
        <div className="mt-4 space-y-4">
          <section className="space-y-2">
            <h3 className="font-medium">Twitter/X</h3>
            <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-2 rounded border">{data.tweet}</pre>
            <button onClick={() => copy(data.tweet)} className="text-xs px-2 py-1 rounded border hover:bg-gray-100">Copiar</button>
          </section>

          <section className="space-y-2">
            <h3 className="font-medium">Instagram (legenda)</h3>
            <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-2 rounded border">{data.instagram}</pre>
            <button onClick={() => copy(data.instagram)} className="text-xs px-2 py-1 rounded border hover:bg-gray-100">Copiar</button>
          </section>

          <section className="space-y-2">
            <h3 className="font-medium">TikTok (hook curto)</h3>
            <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-2 rounded border">{data.tiktok}</pre>
            <button onClick={() => copy(data.tiktok)} className="text-xs px-2 py-1 rounded border hover:bg-gray-100">Copiar</button>
          </section>

          <section className="space-y-1">
            <h3 className="font-medium">Hashtags</h3>
            <div className="text-sm bg-gray-50 p-2 rounded border">{data.hashtags?.join(" ")}</div>
            <button onClick={() => copy(data.hashtags?.join(" ")||"")} className="text-xs px-2 py-1 rounded border hover:bg-gray-100">Copiar</button>
          </section>

          <section className="space-y-1">
            <h3 className="font-medium">Meme (texto topo/baixo)</h3>
            <div className="text-sm bg-gray-50 p-2 rounded border">
              <div><b>Topo:</b> {data.meme?.top}</div>
              <div><b>Baixo:</b> {data.meme?.bottom}</div>
            </div>
          </section>

          <section className="space-y-1">
            <h3 className="font-medium">Thumbnail (texto)</h3>
            <div className="text-sm bg-gray-50 p-2 rounded border">{data.thumbnailText}</div>
          </section>

          {Array.isArray(data.suggestions) && data.suggestions.length ? (
            <section className="space-y-1">
              <h3 className="font-medium">Dicas</h3>
              <ul className="list-disc pl-5 text-sm">
                {data.suggestions.map((d: string, i: number) => <li key={i}>{d}</li>)}
              </ul>
            </section>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-gray-600 mt-2">Clique em "Gerar variações" para criar cópias para redes.</p>
      )}
    </div>
  );
}