"use client";
import React from "react";
import MemeMaker from "@/src/components/MemeMaker";

function useTTS() {
  const [rate, setRate] = React.useState(1);
  const speaking = typeof window !== "undefined" ? window.speechSynthesis?.speaking : false;

  function speak(text: string) {
    try {
      if (!("speechSynthesis" in window)) return alert("TTS não suportado neste navegador.");
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "pt-BR"; u.rate = rate;
      window.speechSynthesis.speak(u);
    } catch {}
  }
  function stop(){ try { window.speechSynthesis?.cancel(); } catch {} }
  return { rate, setRate, speak, stop, speaking };
}

export default function PostActions() {
  const [openMeme, setOpenMeme] = React.useState(false);
  const [openResumo, setOpenResumo] = React.useState(false);
  const [sum30, setSum30] = React.useState<string>("");
  const [sum2m, setSum2m] = React.useState<string>("");

  const { rate, setRate, speak, stop } = useTTS();

  function getPostText(): string {
    const el = document.querySelector("article");
    return el ? (el.textContent || "").trim() : document.body.textContent || "";
  }

  function handleSpeak(){ speak(getPostText()); }
  function handleResumo(){
    // Placeholder local – pode trocar por chamada à API/IA depois
    const txt = getPostText();
    if (!txt) { alert("Conteúdo não encontrado."); return; }
    setSum30((txt.slice(0, 220) + (txt.length > 220 ? "..." : "")));
    setSum2m((txt.slice(0, 900) + (txt.length > 900 ? "..." : "")));
    setOpenResumo(true);
  }

  return (
    <>
      <footer className="fixed bottom-0 inset-x-0 z-50 bg-neutral-900/95 backdrop-blur border-t border-neutral-800">
        <div className="max-w-5xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button onClick={handleSpeak} className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-sm">Ouvir</button>
            <button onClick={stop} className="px-3 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-sm">Parar</button>
            <div className="flex items-center gap-1 text-xs">
              <span>Velocidade</span>
              {[1,1.25,1.5].map(v=>(
                <button key={v} onClick={()=>setRate(v)}
                        className={`px-2 py-0.5 rounded border ${rate===v ? "bg-neutral-200 text-black" : "border-neutral-700"}`}>
                  {v}x
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleResumo} className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-sm">Resumo</button>
            <button onClick={()=>setOpenMeme(true)} className="px-3 py-1 rounded bg-purple-600 hover:bg-purple-500 text-sm">Meme</button>
          </div>
        </div>
      </footer>

      {openResumo && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-end sm:items-center justify-center">
          <div className="w-[min(92vw,760px)] max-h-[90vh] overflow-y-auto bg-neutral-900 border border-neutral-700 rounded-t-2xl sm:rounded-2xl p-4">
            <header className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Resumo do post</h3>
              <button onClick={()=>setOpenResumo(false)} className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-sm">Fechar</button>
            </header>
            <section className="grid gap-3">
              <div>
                <p className="text-sm text-neutral-400 mb-1">~30 segundos</p>
                <p className="whitespace-pre-line">{sum30 || "Gerando..."}</p>
              </div>
              <hr className="border-neutral-800"/>
              <div>
                <p className="text-sm text-neutral-400 mb-1">~2 minutos</p>
                <p className="whitespace-pre-line">{sum2m || "Gerando..."}</p>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => navigator.clipboard.writeText((sum30+"\n\n"+sum2m).trim())}
                        className="px-3 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-sm">Copiar</button>
              </div>
            </section>
          </div>
        </div>
      )}

      {openMeme && <MemeMaker onClose={()=>setOpenMeme(false)} />}
    </>
  );
}