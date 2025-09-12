"use client";
import * as React from "react";

function summarizeByChars(text: string, limit: number) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  // tenta cortar em sentença
  const parts = clean.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const p of parts) {
    if ((out + " " + p).trim().length > limit) break;
    out = (out ? out + " " : "") + p;
  }
  return (out || clean.slice(0, limit)) + " …";
}

type Props = { text: string; title?: string };

export default function SummaryBox({ text, title }: Props) {
  const sum30s = summarizeByChars(text, 280);   // ~30s
  const sum2m  = summarizeByChars(text, 900);   // ~2min
  const [mode, setMode] = React.useState<"30s"|"2min">("30s");
  const current = mode === "30s" ? sum30s : sum2m;

  function copy() {
    navigator.clipboard?.writeText((title ? title + " — " : "") + current).catch(()=>{});
  }
  function share() {
    if (navigator.share) {
      navigator.share({ title: title || "Resumo", text: current }).catch(()=>{});
    } else {
      copy();
    }
  }

  return (
    <div className="rounded-lg border border-neutral-800 p-3 bg-neutral-900/60">
      <div className="flex items-center gap-2">
        <span className="text-sm text-neutral-400">Resumo rápido:</span>
        <div className="inline-flex rounded border border-neutral-700 overflow-hidden">
          <button
            onClick={() => setMode("30s")}
            className={"px-3 py-1 text-sm " + (mode==="30s" ? "bg-neutral-800" : "hover:bg-neutral-800")}
          >
            30s
          </button>
          <button
            onClick={() => setMode("2min")}
            className={"px-3 py-1 text-sm " + (mode==="2min" ? "bg-neutral-800" : "hover:bg-neutral-800")}
          >
            2min
          </button>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={copy} className="px-3 py-1.5 rounded-md border border-neutral-700 hover:bg-neutral-800 text-sm">
            Copiar
          </button>
          <button onClick={share} className="px-3 py-1.5 rounded-md border border-neutral-700 hover:bg-neutral-800 text-sm">
            Compartilhar
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm whitespace-pre-line">{current}</p>
    </div>
  );
}