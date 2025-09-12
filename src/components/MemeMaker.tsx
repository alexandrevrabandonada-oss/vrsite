"use client";
import React from "react";

type Props = { onClose: () => void };

export default function MemeMaker({ onClose }: Props) {
  const [text, setText] = React.useState("texto do meme");
  const [imgUrl, setImgUrl] = React.useState("");
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70">
      <div className="w-[min(92vw,680px)] max-h-[90vh] overflow-y-auto rounded-xl bg-neutral-900 p-4 shadow-xl border border-neutral-700">
        <header className="flex items-center justify-between gap-4 mb-3">
          <h3 className="text-lg font-semibold">Criar meme</h3>
          <button onClick={onClose} className="text-sm px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700">Fechar</button>
        </header>

        <div className="grid gap-3">
          <label className="text-sm">
            Imagem (URL)
            <input value={imgUrl} onChange={e=>setImgUrl(e.target.value)}
              className="mt-1 w-full rounded bg-neutral-800 border border-neutral-700 px-2 py-1 outline-none" placeholder="https://..." />
          </label>
          <label className="text-sm">
            Texto
            <input value={text} onChange={e=>setText(e.target.value)}
              className="mt-1 w-full rounded bg-neutral-800 border border-neutral-700 px-2 py-1 outline-none" />
          </label>

          <div className="relative aspect-square bg-neutral-800 rounded-lg overflow-hidden border border-neutral-700">
            {imgUrl ? (
              <img src={imgUrl} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full grid place-items-center text-neutral-500">Cole uma URL de imagem</div>
            )}
            <p className="absolute inset-x-2 bottom-2 text-center font-extrabold text-white text-2xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] uppercase">
              {text}
            </p>
          </div>

          <div className="flex justify-end gap-2 mt-1">
            <button onClick={() => window.alert("Exportar PNG em breve (8.3 – próximo ajuste).")}
                    className="px-3 py-1 rounded bg-green-600 hover:bg-green-500 font-medium">
              Baixar PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}