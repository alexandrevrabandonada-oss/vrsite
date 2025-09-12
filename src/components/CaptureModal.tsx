"use client";
import * as React from "react";

function validEmail(x: string){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); }
function validWhatsapp(x: string){ return /^[+\d][\d\s()-]{7,}$/.test(x); }

export default function CaptureModal(){
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [consent, setConsent] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [ok, setOk] = React.useState<null | boolean>(null);
  const [msg, setMsg] = React.useState("");

  React.useEffect(() => {
    // 1x por sessão
    const k = sessionStorage.getItem("va_cap_shown");
    if (!k) {
      sessionStorage.setItem("va_cap_shown", "1");
      const t = setTimeout(() => setOpen(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  async function submit(e: React.FormEvent){
    e.preventDefault();
    if (!name.trim()) { setMsg("Informe seu nome"); setOk(false); return; }
    const c = contact.trim();
    if (!c) { setMsg("Informe seu email ou WhatsApp"); setOk(false); return; }
    if (!(validEmail(c) || validWhatsapp(c))) {
      setMsg("Digite um email válido ou WhatsApp com DDD");
      setOk(false); return;
    }
    if (!consent){ setMsg("Você precisa autorizar o contato"); setOk(false); return; }

    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, contact, consent })
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j?.ok) {
        setOk(true);
        setMsg("Obrigado! Entraremos em contato.");
        const to = setTimeout(() => setOpen(false), 1200);
        return () => clearTimeout(to);
      } else {
        setOk(false);
        setMsg(j?.error || "Não foi possível enviar agora.");
      }
    } catch {
      setOk(false);
      setMsg("Falha de rede.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-neutral-800 bg-neutral-950 p-4 shadow-xl">
        <div className="mb-3">
          <h2 className="text-lg font-semibold">Entre para a comunidade</h2>
          <p className="text-sm text-neutral-400">
            Deixe seu email ou WhatsApp para receber novidades, jogos e campanhas.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm">Nome</label>
            <input
              className="mt-1 w-full rounded-md bg-neutral-900 px-3 py-2 outline-none ring-1 ring-neutral-800 focus:ring-neutral-500"
              value={name} onChange={e=>setName(e.target.value)} placeholder="Seu nome"
            />
          </div>
          <div>
            <label className="text-sm">Email ou WhatsApp</label>
            <input
              className="mt-1 w-full rounded-md bg-neutral-900 px-3 py-2 outline-none ring-1 ring-neutral-800 focus:ring-neutral-500"
              value={contact} onChange={e=>setContact(e.target.value)} placeholder="ex: voce@email.com ou +55 24 9...."
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} />
            Autorizo receber contato do VR Abandonada.
          </label>

          {msg && (
            <p className={`text-sm ${ok ? "text-green-400" : "text-red-400"}`}>{msg}</p>
          )}

          <div className="flex items-center gap-2">
            <button
              disabled={loading}
              className="rounded-md bg-white text-black px-4 py-2 font-medium disabled:opacity-60"
            >
              {loading ? "Enviando..." : "Quero participar"}
            </button>
            <button
              type="button"
              className="rounded-md border border-neutral-700 px-3 py-2 text-sm"
              onClick={()=>setOpen(false)}
            >
              Agora não
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}