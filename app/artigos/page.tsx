import type { Metadata } from "next";
import { getArticles } from "@/src/lib/articles";

export const metadata: Metadata = {
  title: "Artigos científicos",
  description: "Coletânea de PDFs curados sobre VR, trabalho e cultura.",
};

export default async function ArticlesPage(){
  const items = await getArticles();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Artigos científicos",
    "hasPart": items.map(a => ({
      "@type": "ScholarlyArticle",
      "name": a.title,
      "url": `/artigos/${a.slug}`
    }))
  };

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-2">Artigos científicos</h1>
      <p className="text-neutral-400 mb-6">
        PDFs selecionados. Clique para abrir o documento.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.length === 0 && (
          <p className="text-neutral-400">Nenhum PDF encontrado em <code>/public/artigos</code>.</p>
        )}
        {items.map(a => (
          <a key={a.slug} href={`/artigos/${a.slug}`} className="block rounded-lg border border-neutral-800 p-4 hover:bg-neutral-900">
            <div className="text-xs text-neutral-500">{a.date ? new Date(a.date).toLocaleDateString("pt-BR") : ""}</div>
            <h2 className="font-semibold mt-1">{a.title}</h2>
            {Array.isArray(a.authors) && a.authors.length > 0 && (
              <p className="text-sm text-neutral-400 mt-1">{a.authors.join(", ")}</p>
            )}
            <div className="mt-3 text-xs text-neutral-500">PDF</div>
          </a>
        ))}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}