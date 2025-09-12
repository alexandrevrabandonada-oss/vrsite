'use client';
"use client";

import * as React from "react";

type ResultItem = {
  ok: boolean;
  name: string;
  slug?: string;
  publicPath?: string;
  title?: string;
  summary?: string;
  error?: string;
  duplicate?: boolean;
  tags?: string[];
  hash?: string;
};

export default function UploadPage() {
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string>("");
  const [list, setList] = React.useState<ResultItem[]>([]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    setList([]);
    try {
      const fd = new FormData(e.currentTarget);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data) throw new Error("Falha no upload");

      if (Array.isArray(data.results)) {
        setList(data.results as ResultItem[]);
        const errors = data.results.filter((r: ResultItem)=> !r.ok);
        if (errors.length) setMsg("⚠️ Alguns arquivos falharam.");
        else setMsg("✅ Upload concluído!");
      } else {
        setMsg(data.ok ? "✅ Upload concluído!" : ("❌ " + (data.error || "Falha no upload")));
      }
      (e.currentTarget as HTMLFormElement).reset();
    } catch (err: any) {
      setMsg("❌ " + (err?.message || String(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-semibold">Enviar PDFs (múltiplos)</h1>
      <p className="text-gray-600 text-sm">
        Envia PDFs para <code>public/articles/&lt;pasta&gt;</code>, evita duplicados por <code>hash</code> e atualiza <code>public/data/articles.json</code>.
      </p>

      <form onSubmit={onSubmit} className="space-y-4 border rounded-xl p-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm">Arquivos (PDF) — pode selecionar vários</label>
          <input name="files" type="file" multiple accept="application/pdf" required className="border rounded px-3 py-2" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm">Pasta destino (opcional, ex: vg/2016)</label>
            <input name="folder" type="text" placeholder="vg/2016" className="border rounded px-3 py-2" />
            <span className="text-xs text-gray-500">Sem ../ e sem barras no início/fim.</span>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm">Título comum (opcional)</label>
            <input name="title" type="text" placeholder="Se vazio, cria a partir do nome" className="border rounded px-3 py-2" />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm">Tags (opcional, separadas por vírgula)</label>
            <input name="tags" type="text" placeholder="saúde, educação, transporte" className="border rounded px-3 py-2" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm">Resumo comum (opcional)</label>
          <textarea name="summary" placeholder="Breve descrição (150-200 caracteres)" className="border rounded px-3 py-2 min-h-[90px]" />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {busy ? "Enviando..." : "Enviar"}
          </button>
          {msg ? <span className="text-sm">{msg}</span> : null}
        </div>
      </form>

      {list.length > 0 ? (
        <div className="border rounded-xl p-4 overflow-x-auto">
          <div className="font-medium mb-3">Resultado ({list.length})</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-3">Arquivo</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Dup</th>
                <th className="py-2 pr-3">slug</th>
                <th className="py-2 pr-3">PDF</th>
                <th className="py-2 pr-3">Tags</th>
                <th className="py-2 pr-3">Hash</th>
                <th className="py-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2 pr-3">{r.name}</td>
                  <td className="py-2 pr-3">{r.ok ? "OK" : ("Erro: " + (r.error || ""))}</td>
                  <td className="py-2 pr-3">{r.duplicate ? "Sim" : "Não"}</td>
                  <td className="py-2 pr-3"><code>{r.slug || ""}</code></td>
                  <td className="py-2 pr-3"><code className="break-all">{r.publicPath || ""}</code></td>
                  <td className="py-2 pr-3">{(r.tags || []).join(", ")}</td>
                  <td className="py-2 pr-3"><code className="break-all">{r.hash || ""}</code></td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      {r.publicPath ? <a className="px-2 py-1 rounded border" href={r.publicPath} target="_blank">Abrir PDF</a> : null}
                      {r.slug ? <a className="px-2 py-1 rounded bg-gray-900 text-white" href={`/artigos/${r.slug}`}>Ver artigo</a> : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </main>
  );
}