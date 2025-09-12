// scripts/generate-articles-from-pdfs.mjs
// Simple scanner: walks public/articles and writes public/data/articles.json
// No PDF parsing; just metadata from filenames and file stats.

import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "public", "articles");
const OUT_DIR = path.join(ROOT, "public", "data");
const OUT_FILE = path.join(OUT_DIR, "articles.json");

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function slugify(name) {
  const base = name.replace(/\.[^.]+$/, "");
  return base
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function humanTitle(name) {
  const base = name.replace(/\.[^.]+$/, ""); // drop extension
  const cleaned = base.replace(/[_\-]+/g, " ").trim();
  return cleaned.replace(/\s+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && /\.pdf$/i.test(entry.name)) {
        const relFromPublic = path
          .relative(path.join(ROOT, "public"), full)
          .replace(/\\/g, "/");
        const stat = fs.statSync(full);
        const item = {
          title: humanTitle(entry.name),
          slug: slugify(entry.name),
          publicPath: "/" + relFromPublic,
          file: relFromPublic,         // relative under /public
          size: stat.size,
          mtime: stat.mtime.toISOString(),
        };
        out.push(item);
      }
    }
  }
  return out.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}

function main() {
  ensureDir(OUT_DIR);
  ensureDir(ARTICLES_DIR); // make sure folder exists to drop PDFs into
  const items = walk(ARTICLES_DIR);
  const json = {
    generatedAt: new Date().toISOString(),
    count: items.length,
    items,
  };
  fs.writeFileSync(OUT_FILE, JSON.stringify(json, null, 2));
  console.log(`[PDF-AUTO v2] Gerado ${OUT_FILE} com ${items.length} itens.`);
}

try {
  main();
} catch (err) {
  console.error("[PDF-AUTO v2] Falhou:", err?.stack || err);
  process.exitCode = 1;
}
