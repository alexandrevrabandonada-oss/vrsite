import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mobilização",
  description: "Ferramentas para agir: denúncias e contato com representantes.",
  openGraph: {
    title: "Mobilização — VR Abandonada",
    description: "Ferramentas para agir: denúncias e contato com representantes.",
    url: "/mobilize",
    siteName: "VR Abandonada",
    type: "website"
  }
};

export default function MobilizePage() {
  const cards = [
    {
      href: "/denunciar",
      title: "Denunciar",
      desc: "Canais oficiais (MPT, MP Estadual, MPF) com mensagens prontas para copiar e enviar."
    },
    {
      href: "/representantes",
      title: "Representantes",
      desc: "Contatos de vereadores e deputados (telefone, e-mail, WhatsApp) com texto pronto."
    }
  ];

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Mobilização</h1>
        <p className="text-sm text-neutral-400">
          Ferramentas práticas para agir agora mesmo.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group block rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 hover:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-700"
          >
            <h2 className="text-lg font-semibold mb-1 group-hover:underline">
              {c.title}
            </h2>
            <p className="text-sm text-neutral-400">{c.desc}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}