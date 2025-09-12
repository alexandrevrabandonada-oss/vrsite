"use client";
import * as React from "react";

type Props = { text: string };

export default function TtsPlayer({ text }: Props) {
  const [rate, setRate] = React.useState(1);
  const [speaking, setSpeaking] = React.useState(false);

  React.useEffect(() => {
    const onEnd = () => setSpeaking(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("end", onEnd as any);
      return () => window.speechSynthesis.removeEventListener("end", onEnd as any);
    }
  }, []);

  function speak() {
    if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }
  function stop() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return (
    <div className="rounded-lg border border-neutral-800 p-3 bg-neutral-900/60">
      <div className="flex items-center gap-3">
        <button
          onClick={speaking ? stop : speak}
          className="px-3 py-1.5 rounded-md border border-neutral-700 hover:bg-neutral-800"
        >
          {speaking ? "Parar" : "Escutar"}
        </button>
        <label className="text-sm text-neutral-400">
          Velocidade{" "}
          <select
            className="bg-neutral-800 border border-neutral-700 rounded px-2 py-1"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            <option value={1}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
          </select>
        </label>
      </div>
      <p className="mt-2 text-xs text-neutral-400">Lê o conteúdo do post no seu navegador (sem servidor).</p>
    </div>
  );
}