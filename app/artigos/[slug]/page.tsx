import type { Metadata } from "next";
import { getArticle, getArticles } from "@/src/lib/articles";
import { notFound } from "next/navigation";

type Props = { params: { slug: string } };

export async function generateStaticParams(){
  const items = await getArticles();
  return items.map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata>{
  const a = await getArticle(params.slug);
  if (!a) return { title: "Artigo não encontrado" };
  return {
    title: a.title,
    description: a.description || "Artigo em PDF",
    openGraph: {
      title: a.title,
      type: "article",
      url: `/artigos/${a.slug}`
    },
  };
}

export default async function ArticlePage({ params }: Props){
  const a = await getArticle(params.slug);
  if (!a) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "name": a.title,
    "url": `/artigos/${a.slug}`,
    "datePublished": a.date,
    "author": Array.isArray(a.authors) ? a.authors.map(n => ({ "@type": "Person", "name": n })) : undefined
  };

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6">
      <a href="/artigos" className="text-sm text-blue-400 hover:underline">&larr; Voltar</a>
      <h1 className="text-2xl md:text-3xl font-bold mt-2">{a.title}</h1>
      {Array.isArray(a.authors) && a.authors.length > 0 && (
        <p className="text-sm text-neutral-400 mt-1">{a.authors.join(", ")}</p>
      )}

      <div className="mt-4 rounded-lg overflow-hidden border border-neutral-800 bg-black">
        <iframe
          src={`${a.file}#toolbar=1&navpanes=0`}
          className="w-full h-[80vh]"
          title={a.title}
        />
      </div>

      <div className="mt-4 flex gap-3">
        <a href={a.file} download className="px-4 py-2 rounded-md bg-white text-black">Baixar PDF</a>
        <a href={a.file} target="_blank" className="px-4 py-2 rounded-md border border-neutral-700">Abrir em nova aba</a>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}