"use client";

import * as React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gerador de Memes",
  description: "Crie memes no navegador e baixe em PNG."
};

export default function MemePage() {
  const [img, setImg] = React.useState<HTMLImageElement|null>(null);
  const [top, setTop] = React.useState("");
  const [bottom, setBottom] = React.useState("");
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const image = new Image();
    image.onload = () => { setImg(image); draw(image, top, bottom); URL.revokeObjectURL(url); };
    image.src = url;
  }

  function draw(image: HTMLImageElement, t: string, b: string) {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const W = 800;
    const H = Math.round((image.height / image.width) * W);
    c.width = W; c.height = H;
    ctx.drawImage(image, 0, 0, W, H);

    function textLines(s: string, y: number) {
      ctx.font = "bold 36px Impact, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.lineWidth = 6;
      const lines = s.toUpperCase().split(/\n+/);
      lines.forEach((line, i) => {
        const yy = y + i * 44;
        ctx.strokeText(line, W/2, yy);
        ctx.fillText(line, W/2, yy);
      });
    }

    if (t) textLines(t, 50);
    if (b) textLines(b, H - 30 - (b.includes("\n") ? 44 : 0));
  }

  React.useEffect(() => { if (img) draw(img, top, bottom); }, [img, top, bottom]);

  function download() {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.download = "meme.png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-4">Gerador de Memes</h1>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-neutral-800 p-4 bg-neutral-900/60">
          <label className="block text-sm text-neutral-300 mb-2">Imagem</label>
          <input type="file" accept="image/*" onChange={onFile} className="text-sm" />

          <label className="block text-sm text-neutral-300 mt-4">Texto superior</label>
          <textarea value={top} onChange={(e)=>setTop(e.target.value)} className="w-full h-20 rounded bg-neutral-800 border border-neutral-700 p-2"/>

          <label className="block text-sm text-neutral-300 mt-2">Texto inferior</label>
          <textarea value={bottom} onChange={(e)=>setBottom(e.target.value)} className="w-full h-20 rounded bg-neutral-800 border border-neutral-700 p-2"/>

          <div className="mt-3 flex gap-2">
            <button onClick={download} disabled={!img} className="px-3 py-1.5 rounded-md border border-neutral-700 hover:bg-neutral-800 disabled:opacity-50">Baixar PNG</button>
          </div>

          <p className="mt-2 text-xs text-neutral-400">Tudo roda no seu navegador (nada é enviado para servidor).</p>
        </div>

        <div className="rounded-xl border border-neutral-800 p-2 bg-black">
          <canvas ref={canvasRef} className="w-full h-auto" />
        </div>
      </div>
    </main>
  );
}