@echo off
setlocal
echo === Atualizando gerador de artigos (usa titulo do PDF) ===
if not exist package.json (
  echo [ERRO] Rode este .bat NA RAIZ do projeto (onde fica package.json).
  pause
  exit /b 1
)

if not exist scripts mkdir scripts

REM Escreve o arquivo scripts\generate-articles-from-pdfs.mjs
>scripts\generate-articles-from-pdfs.mjs echo // scripts/generate-articles-from-pdfs.mjs
>>scripts\generate-articles-from-pdfs.mjs echo // v3 — Títulos automáticos a partir do metadata do PDF (fallback: nome do arquivo bonito)
>>scripts\generate-articles-from-pdfs.mjs echo import { promises as fs } from 'fs';
>>scripts\generate-articles-from-pdfs.mjs echo import path from 'path';
>>scripts\generate-articles-from-pdfs.mjs echo import fg from 'fast-glob';
>>scripts\generate-articles-from-pdfs.mjs echo import slugify from 'slugify';
>>scripts\generate-articles-from-pdfs.mjs echo import { createHash } from 'crypto';
>>scripts\generate-articles-from-pdfs.mjs echo import { PDFDocument } from 'pdf-lib';
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo const ROOT = process.cwd();
>>scripts\generate-articles-from-pdfs.mjs echo const ARTICLES_DIR = path.join(ROOT, 'public', 'articles');
>>scripts\generate-articles-from-pdfs.mjs echo const OUT_FILE = path.join(ROOT, 'public', 'data', 'articles.json');
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo function niceFromFilename(filename) {
>>scripts\generate-articles-from-pdfs.mjs echo   const noExt = filename.replace(/\.[Pp][Dd][Ff]$/, '');
>>scripts\generate-articles-from-pdfs.mjs echo   const repl = noExt
>>scripts\generate-articles-from-pdfs.mjs echo     .replace(/[_\-]+/g, ' ')
>>scripts\generate-articles-from-pdfs.mjs echo     .replace(/\s+/g, ' ')
>>scripts\generate-articles-from-pdfs.mjs echo     .trim();
>>scripts\generate-articles-from-pdfs.mjs echo   return repl.replace(/\b\w/g, (c) => c.toUpperCase());
>>scripts\generate-articles-from-pdfs.mjs echo }
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo function hashId(s) {
>>scripts\generate-articles-from-pdfs.mjs echo   return createHash('sha1').update(s).digest('hex').slice(0, 12);
>>scripts\generate-articles-from-pdfs.mjs echo }
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo function toSlug(s) {
>>scripts\generate-articles-from-pdfs.mjs echo   return slugify(s, { lower: true, strict: true });
>>scripts\generate-articles-from-pdfs.mjs echo }
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo async function main() {
>>scripts\generate-articles-from-pdfs.mjs echo   try {
>>scripts\generate-articles-from-pdfs.mjs echo     await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
>>scripts\generate-articles-from-pdfs.mjs echo     const entries = await fg(['**/*.pdf', '**/*.PDF'], {
>>scripts\generate-articles-from-pdfs.mjs echo       cwd: ARTICLES_DIR,
>>scripts\generate-articles-from-pdfs.mjs echo       onlyFiles: true,
>>scripts\generate-articles-from-pdfs.mjs echo       caseSensitiveMatch: false,
>>scripts\generate-articles-from-pdfs.mjs echo     });
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo     const items = [];
>>scripts\generate-articles-from-pdfs.mjs echo     for (const rel of entries) {
>>scripts\generate-articles-from-pdfs.mjs echo       const abs = path.join(ARTICLES_DIR, rel);
>>scripts\generate-articles-from-pdfs.mjs echo       const url = '/articles/' + rel.replace(/\\/g, '/');
>>scripts\generate-articles-from-pdfs.mjs echo       const folder = path.dirname(rel).split(path.sep)[0] || 'geral';
>>scripts\generate-articles-from-pdfs.mjs echo       const filename = path.basename(rel);
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo       let title = null;
>>scripts\generate-articles-from-pdfs.mjs echo       let authors = '';
>>scripts\generate-articles-from-pdfs.mjs echo       let year = undefined;
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo       try {
>>scripts\generate-articles-from-pdfs.mjs echo         const bytes = await fs.readFile(abs);
>>scripts\generate-articles-from-pdfs.mjs echo         const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
>>scripts\generate-articles-from-pdfs.mjs echo         if (typeof pdfDoc.getTitle === 'function') {
>>scripts\generate-articles-from-pdfs.mjs echo           title = pdfDoc.getTitle();
>>scripts\generate-articles-from-pdfs.mjs echo           if (title && typeof title !== 'string') title = String(title);
>>scripts\generate-articles-from-pdfs.mjs echo           if (title) title = title.trim();
>>scripts\generate-articles-from-pdfs.mjs echo         }
>>scripts\generate-articles-from-pdfs.mjs echo         if (typeof pdfDoc.getAuthor === 'function') {
>>scripts\generate-articles-from-pdfs.mjs echo           const a = pdfDoc.getAuthor();
>>scripts\generate-articles-from-pdfs.mjs echo           if (a) authors = String(a);
>>scripts\generate-articles-from-pdfs.mjs echo         }
>>scripts\generate-articles-from-pdfs.mjs echo         if (typeof pdfDoc.getCreationDate === 'function') {
>>scripts\generate-articles-from-pdfs.mjs echo           const d = pdfDoc.getCreationDate();
>>scripts\generate-articles-from-pdfs.mjs echo           if (d instanceof Date && !isNaN(d.valueOf())) year = d.getFullYear();
>>scripts\generate-articles-from-pdfs.mjs echo         }
>>scripts\generate-articles-from-pdfs.mjs echo       } catch {}
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo       if (!title || !title.trim()) title = niceFromFilename(filename);
>>scripts\generate-articles-from-pdfs.mjs echo       const id = hashId(rel + '::' + title);
>>scripts\generate-articles-from-pdfs.mjs echo       const category = folder.toLowerCase();
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo       items.push({
>>scripts\generate-articles-from-pdfs.mjs echo         id, title, authors, year, category,
>>scripts\generate-articles-from-pdfs.mjs echo         source: 'upload', url, summary: '', slug: toSlug(title), fileName: filename,
>>scripts\generate-articles-from-pdfs.mjs echo       });
>>scripts\generate-articles-from-pdfs.mjs echo     }
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo     items.sort((a, b) => {
>>scripts\generate-articles-from-pdfs.mjs echo       const ya = a.year || 0, yb = b.year || 0;
>>scripts\generate-articles-from-pdfs.mjs echo       if (ya !== yb) return yb - ya;
>>scripts\generate-articles-from-pdfs.mjs echo       return (a.title || '').localeCompare(b.title || '');
>>scripts\generate-articles-from-pdfs.mjs echo     });
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo     await fs.writeFile(OUT_FILE, JSON.stringify({ items }, null, 2), 'utf-8');
>>scripts\generate-articles-from-pdfs.mjs echo     console.log(`[PDF-AUTO-INDEX v3] Gerado ${OUT_FILE} com ${items.length} itens.`);
>>scripts\generate-articles-from-pdfs.mjs echo   } catch (err) {
>>scripts\generate-articles-from-pdfs.mjs echo     console.error('[PDF-AUTO-INDEX v3] Erro:', err?.message || err);
>>scripts\generate-articles-from-pdfs.mjs echo     process.exitCode = 1;
>>scripts\generate-articles-from-pdfs.mjs echo   }
>>scripts\generate-articles-from-pdfs.mjs echo }
>>scripts\generate-articles-from-pdfs.mjs echo.
>>scripts\generate-articles-from-pdfs.mjs echo main();
echo Feito. Agora execute: npm run build
pause
