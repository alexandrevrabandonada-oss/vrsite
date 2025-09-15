import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";

type Artigo = {
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  cover?: string;
};

function slugify(s: string) {
  return String(s)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function loadAll(): Artigo[] {
  try {
    const p = path.join(process.cwd(), "public", "data", "articles.json");
    const raw = fs.readFileSync(p, "utf8");
    const arr = JSON.parse(raw);
    return (Array.isArray(arr) ? arr : []).map((a: any) => ({
      ...a,
      slug: a?.slug ?? slugify(a?.title ?? ""),
    }));
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  return loadAll().map(a => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const list = loadAll();
  const s = decodeURIComponent(params.slug || "");
  const art = list.find(a => a.slug === s);
  if (!art) return {};
  return {
    title: art.title,
    description: art.excerpt ?? "",
    openGraph: {
      title: art.title,
      description: art.excerpt ?? "",
      images: art.cover ? [art.cover] : [],
    },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const s = decodeURIComponent(params.slug || "");
  const list = loadAll();
  const art = list.find(a => a.slug === s);
  if (!art) return notFound();

  return (
    <main className="container prose-invert">
      <h1 className="text-3xl font-semibold mb-4">{art.title}</h1>
      {art.excerpt && <p className="text-muted-foreground mb-6">{art.excerpt}</p>}
      {art.cover && <img src={art.cover} alt="" className="rounded-xl mb-6" />}
      {art.content ? <article dangerouslySetInnerHTML={{ __html: art.content }} /> : null}
    </main>
  );
}
