import { promises as fs } from "fs";
import path from "path";

export type Article = {
  slug: string;
  title: string;
  file: string;          // /artigos/arquivo.pdf
  authors?: string[];
  description?: string;
  date?: string;         // ISO
};

const dataFile = path.join(process.cwd(), "data", "artigos.json");
const publicDir = path.join(process.cwd(), "public", "artigos");

async function loadIndex(): Promise<Article[]> {
  // tenta data/artigos.json
  try {
    const txt = await fs.readFile(dataFile, "utf8");
    const arr = JSON.parse(txt);
    if (Array.isArray(arr)) return arr as Article[];
  } catch {}

  // fallback: varre public/artigos
  try {
    const files = await fs.readdir(publicDir);
    const out: Article[] = [];
    for (const f of files) {
      if (!f.toLowerCase().endsWith(".pdf")) continue;
      const slug = f.replace(/\.pdf$/i, "");
      const file = `/artigos/${f}`;
      let meta: any = {};
      try {
        const jtxt = await fs.readFile(path.join(publicDir, `${slug}.json`), "utf8");
        meta = JSON.parse(jtxt);
      } catch {}
      const stat = await fs.stat(path.join(publicDir, f));
      out.push({
        slug,
        title: meta.title || slug.replace(/[-_]+/g, " ").trim(),
        file,
        authors: meta.authors,
        description: meta.description,
        date: meta.date || stat.mtime.toISOString(),
      });
    }
    return out.sort((a,b)=> (b.date||"").localeCompare(a.date||""));
  } catch {
    return [];
  }
}

export async function getArticles(){ return loadIndex(); }
export async function getArticle(slug: string){
  const list = await loadIndex();
  return list.find(a => a.slug === slug);
}