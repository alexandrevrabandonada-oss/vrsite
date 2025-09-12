"use client";

import * as React from "react";
import Link from "next/link";

type Item = {
  slug?: string;
  title?: string;
  publicPath?: string;
  url?: string;
  relPath?: string;
  file?: string;
};

type Props = {
  items: Item[];
  folders: string[]; // ex.: ["","vg","vg/2016","relatorios"]
};

function normalizePublicPath(p?: string): string {
  if (!p) return "";
  let s = p.replace(/\\/g, "/");
  if (!s.startsWith("/")) s = "/" + s;
  if (!s.startsWith("/articles/")) s = "/articles/" + s.replace(/^\/+/, "");
  return s.split("/").map((seg, i) => i < 2 ? seg : encodeURIComponent(seg)).join("/");
}

// Deriva a pasta (parte depois de /articles/, sem o nome do arquivo)
function folderOf(it: Item): string {
  const raw = it.publicPath || it.relPath || it.file || it.url || "";
  const norm = normalizePublicPath(raw).replace(/^\/articles\//, ""); // vg/2016/arquivo.pdf
  const parts = norm.split("/").filter(Boolean);
  if (parts.length <= 1) return ""; // está na raiz
  parts.pop(); // remove arquivo
  return parts.join("/");
}

// Thumb SVG simples (placeholder)
function PdfThumb({ className = "" }: { className?: string }) {
  return (
    <div className={["aspect-[4/3] w-full bg-gray-100 border rounded-md flex items-center justify-center", className].join(" ")}>
      <svg viewBox="0 0 24 24" className="w-10 h-10 text-gray-400" aria-hidden="true">
        <path fill="currentColor" d="M6 2h7l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V8h5" />
        <rect x="7" y="11" width="10" height="2" rx="1" fill="currentColor" opacity=".25"/>
        <rect x="7" y="15" width="8" height="2" rx="1" fill="currentColor" opacity=".25"/>
      </svg>
    </div>
  );
}

export default function ArtigosListClient({ items, folders }: Props) {
  const [q, setQ] = React.useState("");
  const [folder, setFolder] = React.useState<string>("");

  const filtered = React.useMemo(() => {
    const qq = (q || "").trim().toLowerCase();
    const ff = (folder || "").toLowerCase();

    return (items || []).filter((it) => {
      const title = (it.title || "").toLowerCase();
      const file  = (it.file || it.relPath || it.publicPath || it.url || "").toLowerCase();

      if (ff) {
        const raw = (it.publicPath || it.relPath || it.file || it.url || "");
        let norm = normalizePublicPath(raw);
        const after = norm.replace(/^\/articles\//, "");
        if (!after.startsWith(ff)) return false;
      }

      if (qq) {
        if (!(title.includes(qq) || file.includes(qq))) return false;
      }
      return true;
    });
  }, [items, q, folder]);

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex flex-col">
          <label className="text-xs text-gray-600">Buscar</label>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Título, arquivo..."
            className="border rounded px-3 py-2 min-w-[240px]"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-gray-600">Pasta</label>
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">(todas)</option>
            {folders.map((f) => (
              <option key={f} value={f}>{f || "(raiz)"}</option>
            ))}
          </select>
        </div>

        <div className="ml-auto text-sm text-gray-500">
          {filtered.length} resultado(s)
        </div>
      </div>

      {/* Grid de cards */}
      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((it, idx) => {
            const slug = it.slug || "";
            const pdfPath = normalizePublicPath(it.publicPath || it.relPath || it.file || it.url || "");
            const folder = folderOf(it);
            return (
              <div key={slug || idx} className="border rounded-xl overflow-hidden hover:shadow-md transition-shadow bg-white flex flex-col">
                <PdfThumb />
                <div className="p-3 flex flex-col gap-2 grow">
                  {folder ? (
                    <span className="self-start text-[11px] px-2 py-0.5 rounded-full bg-gray-100 border text-gray-600">{folder}</span>
                  ) : (
                    <span className="self-start text-[11px] px-2 py-0.5 rounded-full bg-gray-100 border text-gray-600">(raiz)</span>
                  )}
                  <div className="font-medium text-gray-900 line-clamp-2 min-h-[3rem]">{it.title || slug}</div>
                  <div className="text-xs text-gray-500 break-all">
                    {pdfPath}
                  </div>
                </div>
                <div className="p-3 pt-0 flex gap-2">
                  <Link
                    href={`/artigos/${slug}`}
                    className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm"
                  >
                    Abrir
                  </Link>
                  {pdfPath ? (
                    <a
                      href={pdfPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded border text-sm"
                    >
                      PDF
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border rounded-lg p-6 text-center text-gray-600 bg-gray-50">
          Nenhum resultado para os filtros atuais.
          <div className="mt-3">
            <button
              className="text-sm underline"
              onClick={() => { setQ(""); setFolder(""); }}
            >
              Limpar filtros
            </button>
          </div>
        </div>
      )}
    </div>
  );
}