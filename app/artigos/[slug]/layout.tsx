import type { Metadata } from "next";
import { getBaseUrl } from "@/src/lib/http";
import fs from "node:fs";
import path from "node:path";

type Artigo = {
  slug: string;
  title: string;
  authors?: string[];
  abstract?: string;
  year?: number;
  pdf?: string;       // ex: "/artigos/meu_arquivo.pdf"
  thumbnail?: string; // opcional
};

function readOne(slug: string): Artigo | null {
  try {
    const p = path.join(process.cwd(), "public", "data", "artigos.json");
    if (!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, "utf8");
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return null;
    return arr.find((a: Artigo) => a.slug === slug) || null;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const base = getBaseUrl();
  const a = readOne(params.slug);
  const title = a?.title ? `${a.title} • Artigos` : "Artigo • VR Abandonada";
  const desc  = a?.abstract?.slice(0, 160) || "Artigo científico do acervo VR Abandonada";
  const url   = `${base}/artigos/${params.slug}`;
  const img   = a?.thumbnail;

  return {
    title, description: desc, alternates: { canonical: `/artigos/${params.slug}` },
    openGraph: { title, description: desc, url, type: "article", images: img ? [{ url: img }] : undefined },
    twitter: img ? { card: "summary_large_image", title, description: desc, images: [img] } : undefined
  };
}

export default function ArtigoLayout({ children, params }: { children: React.ReactNode, params: { slug: string } }) {
  const base = getBaseUrl();
  const a = readOne(params.slug);
  const jsonLd = a && {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: a.title,
    name: a.title,
    author: (a.authors || []).map(n => ({ "@type": "Person", name: n })),
    datePublished: a.year ? `${a.year}-01-01` : undefined,
    description: a.abstract || undefined,
    isPartOf: { "@type": "CreativeWorkSeries", name: "Acervo de Artigos VR Abandonada" },
    url: `${base}/artigos/${a.slug}`,
    encoding: a.pdf ? [{ "@type": "MediaObject", fileFormat: "application/pdf", contentUrl: `${base}${a.pdf}` }] : undefined
  };

  return (
    <>
      {children}
      {!!a && (
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
    </>
  );
}