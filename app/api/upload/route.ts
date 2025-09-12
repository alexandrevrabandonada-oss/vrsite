import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import crypto from "crypto";

export const runtime = "nodejs";

// Limites
const MAX_MB = Number(process.env.UPLOAD_MAX_MB || 50);
const ALLOWED_EXT = [".pdf"];

type Article = {
  slug: string;
  title: string;
  publicPath: string;
  summary?: string;
  file?: string;
  relPath?: string;
  tags?: string[];
  hash?: string;        // novo
  size?: number;        // bytes
  uploadedAt?: string;  // ISO
};

function ensureDir(p: string) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}
function extOf(name: string) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}
function normalizeFolder(raw?: string) {
  const f = (raw || "").trim().replace(/\\+/g, "/").replace(/^\/+|\/+$/g, "");
  if (f.includes("..")) return "";
  return f;
}
function slugifyBase(name: string) {
  const base = name.replace(/\.[^.]+$/, "");
  return base
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function titleFromFilename(name: string) {
  const base = name.replace(/\.[^.]+$/, "");
  const cleaned = base
    .replace(/[_\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.replace(/\b\w/g, (m) => m.toUpperCase()); // capitaliza primeiras letras
}
function readArticlesJson() {
  const jsonPath = path.join(process.cwd(), "public", "data", "articles.json");
  try {
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      return { jsonPath, data: (data && typeof data === "object" ? data : { items: [] }) as { items: Article[] } };
    }
  } catch {}
  return { jsonPath, data: { items: [] as Article[] } };
}
function saveArticlesJson(jsonPath: string, data: any) {
  ensureDir(path.dirname(jsonPath));
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    // arquivos: "file" (único) e/ou "files" (múltiplo)
    const files: File[] = [];
    const single = formData.get("file");
    if (single && single instanceof File) files.push(single);
    for (const f of formData.getAll("files")) {
      if (f && f instanceof File) files.push(f);
    }
    if (!files.length) {
      return NextResponse.json({ ok: false, error: "Nenhum arquivo enviado (use 'file' ou 'files')." }, { status: 400 });
    }

    const folder  = normalizeFolder((formData.get("folder") as string || ""));
    const titleIn = (formData.get("title")  as string || "").trim();
    const summary = (formData.get("summary") as string || "").trim();
    const tagsStr = (formData.get("tags")   as string || "").trim();
    const tags    = tagsStr ? tagsStr.split(",").map(s => s.trim()).filter(Boolean) : [];

    const destRoot = path.join(process.cwd(), "public", "articles");
    const destDir  = folder ? path.join(destRoot, folder) : destRoot;
    ensureDir(destDir);

    const { jsonPath, data } = readArticlesJson();
    data.items ||= [];

    const results: any[] = [];
    for (const file of files) {
      const name = file.name || "arquivo.pdf";
      const ext  = extOf(name);
      if (!ALLOWED_EXT.includes(ext)) {
        results.push({ ok: false, name, error: `Extensão não permitida: ${ext}` });
        continue;
      }
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > MAX_MB) {
        results.push({ ok: false, name, error: `Arquivo excede ${MAX_MB} MB (${sizeMb.toFixed(1)} MB)` });
        continue;
      }

      // Buffer + hash
      const buf  = Buffer.from(await file.arrayBuffer());
      const hash = crypto.createHash("sha256").update(buf).digest("hex");

      // Checa duplicado por hash
      const dup = data.items.find(it => it.hash === hash);
      if (dup) {
        results.push({
          ok: true,
          name,
          duplicate: true,
          slug: dup.slug,
          publicPath: dup.publicPath,
          title: dup.title,
          summary: dup.summary || "",
          tags: dup.tags || [],
          hash: dup.hash,
          note: "Arquivo já existente (hash idêntico)."
        });
        continue;
      }

      // Nome destino único
      const base = slugifyBase(name) || "arquivo";
      let destName = base + ext;
      let n = 2;
      while (fs.existsSync(path.join(destDir, destName))) {
        destName = `${base}-${n}${ext}`;
        n++;
      }

      // grava arquivo
      const destAbs = path.join(destDir, destName);
      fs.writeFileSync(destAbs, buf);

      const relFromPublic = path
        .relative(path.join(process.cwd(), "public"), destAbs)
        .replace(/\\/g, "/");
      const publicPath = "/" + relFromPublic;

      const slug = slugifyBase(destName);
      const title = titleIn || titleFromFilename(name);

      const item: Article = {
        slug,
        title,
        publicPath,
        summary,
        file: destName,
        relPath: folder ? `${folder}/${destName}` : destName,
        tags,
        hash,
        size: buf.length,
        uploadedAt: new Date().toISOString()
      };
      data.items.push(item);

      results.push({
        ok: true,
        name,
        duplicate: false,
        slug,
        publicPath,
        title,
        summary,
        tags,
        hash
      });
    }

    saveArticlesJson(jsonPath, data);
    const anyError = results.some(r => !r.ok);
    return NextResponse.json({ ok: !anyError, results, folder, count: results.length });
  } catch (err: any) {
    console.error("[upload] error:", err);
    return NextResponse.json({ ok: false, error: String(err?.message || err) }, { status: 500 });
  }
}