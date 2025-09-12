import fs from "fs";
import path from "path";

try {
  const root = process.cwd();
  const articlesDir = path.join(root, "public", "articles");
  const outDir = path.join(root, "public", "data");
  fs.mkdirSync(outDir, { recursive: true });

  const items = [];
  function titleize(base) {
    const clean = base
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    // Remove acentos p/ padronizar capitalização
    const noAccents = clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return noAccents.replace(/\b\w/g, (m) => m.toUpperCase());
  }
  function slugify(base) {
    return base
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && /\.pdf$/i.test(entry.name)) {
        const relFromPublic = path
          .relative(path.join(root, "public"), full)
          .replace(/\\/g, "/");
        const relFromArticles = path
          .relative(articlesDir, full)
          .replace(/\\/g, "/");
        const publicPath = "/" + relFromPublic;
        const file = path.basename(full);
        const base = file.replace(/\.[^.]+$/, "");
        const stat = fs.statSync(full);
        items.push({
          title: titleize(base),
          slug: slugify(base),
          publicPath,
          relPath: relFromArticles,
          file,
          mtime: stat.mtime.toISOString(),
          size: stat.size
        });
      }
    }
  }

  if (fs.existsSync(articlesDir)) {
    walk(articlesDir);
  } else {
    console.warn("[PDF-AUTO] AVISO: pasta public/articles não existe. Criando vazia.");
    fs.mkdirSync(articlesDir, { recursive: true });
  }

  const outFile = path.join(outDir, "articles.json");
  const payload = { generatedAt: new Date().toISOString(), items };
  fs.writeFileSync(outFile, JSON.stringify(payload, null, 2));
  console.log(`[PDF-AUTO] Gerado ${outFile} com ${items.length} itens.`);
} catch (e) {
  console.error("[PDF-AUTO] ERRO:", e?.message || e);
  process.exit(1);
}
