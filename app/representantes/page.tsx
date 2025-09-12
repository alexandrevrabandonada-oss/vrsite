"use client";

import * as React from "react";

type Representante = {
  nivel: string;
  cidade?: string;
  estado?: string;
  nome: string;
  partido?: string;
  telefone?: string;
  email?: string;
  whatsapp?: string;
  instagram?: string;
  twitter?: string;
};

export default function RepresentantesPage() {
  const [lista, setLista] = React.useState<Representante[]>([]);
  const [q, setQ] = React.useState("");

  React.useEffect(() => {
    // carrega JSON público
    fetch("/data/representantes.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setLista(Array.isArray(data) ? data : []))
      .catch(() => setLista([]));
  }, []);

  const filtrada = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return lista;
    return lista.filter((r) => {
      const texto = [
        r.nome, r.nivel, r.partido, r.cidade, r.estado,
        r.telefone, r.email
      ].filter(Boolean).join(" ").toLowerCase();
      return texto.includes(s);
    });
  }, [q, lista]);

  function copiarMensagem(rep: Representante) {
    const cidadeOuEstado = rep.cidade ? rep.cidade : (rep.estado ? rep.estado : "RJ");
    const msg = `Sou morador de ${cidadeOuEstado} e peço providências sobre as condições de trabalho e direitos violados em Volta Redonda/CSN. Aguardo retorno.`;
    navigator.clipboard?.writeText(msg);
  }

  function linkWhatsApp(num?: string, rep?: Representante) {
    if (!num) return "#";
    const cidadeOuEstado = rep?.cidade ? rep.cidade : (rep?.estado ? rep.estado : "RJ");
    const msg = `Olá, ${rep?.nome}. Sou morador de ${cidadeOuEstado} e peço providências sobre as condições de trabalho e direitos violados em Volta Redonda/CSN.`;
    return `https://wa.me/${num.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
  }

  return (
    <main className="max-w-5xl mx-auto p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Representantes</h1>
        <p className="text-neutral-400">Contatos úteis para mobilização — copie a mensagem e envie por WhatsApp, e-mail ou telefone.</p>
        <div className="mt-4">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, partido, cidade, estado…"
            className="w-full md:w-96 px-3 py-2 rounded-md bg-neutral-900 border border-neutral-700 outline-none"
          />
        </div>
      </header>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="min-w-full text-sm">
          <thead className="bg-neutral-900/70">
            <tr>
              <th className="text-left p-3">Nome</th>
              <th className="text-left p-3">Nível</th>
              <th className="text-left p-3">Partido</th>
              <th className="text-left p-3">Local</th>
              <th className="text-left p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrada.length === 0 ? (
              <tr>
                <td className="p-4 text-neutral-400" colSpan={5}>Nenhum resultado.</td>
              </tr>
            ) : (
              filtrada.map((r, i) => (
                <tr key={i} className="border-t border-neutral-800">
                  <td className="p-3 font-medium">{r.nome}</td>
                  <td className="p-3">{r.nivel}</td>
                  <td className="p-3">{r.partido || "-"}</td>
                  <td className="p-3">{r.cidade || r.estado || "-"}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      {r.whatsapp && (
                        <a
                          className="px-3 py-1.5 rounded bg-green-500 text-black hover:opacity-90"
                          href={linkWhatsApp(r.whatsapp, r)}
                          target="_blank" rel="noreferrer"
                        >
                          WhatsApp
                        </a>
                      )}
                      {r.email && (
                        <a
                          className="px-3 py-1.5 rounded bg-blue-500 text-black hover:opacity-90"
                          href={`mailto:${r.email}`}
                        >
                          E-mail
                        </a>
                      )}
                      {r.telefone && (
                        <a
                          className="px-3 py-1.5 rounded bg-neutral-200 text-black hover:opacity-90"
                          href={`tel:${r.telefone}`}
                        >
                          Ligar
                        </a>
                      )}
                      <button
                        onClick={() => copiarMensagem(r)}
                        className="px-3 py-1.5 rounded bg-amber-500 text-black hover:opacity-90"
                      >
                        Copiar mensagem
                      </button>
                      {r.instagram && (
                        <a
                          className="px-3 py-1.5 rounded bg-pink-500 text-black hover:opacity-90"
                          href={r.instagram} target="_blank" rel="noreferrer"
                        >
                          Instagram
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}