@echo off
chcp 65001 >nul
setlocal ENABLEDELAYEDEXPANSION
title BUILD 1 - APPLY (v2, self-contained)

echo === BUILD 1 - APPLY v2 ===

REM 0) Garante pastas
if not exist "scripts" mkdir "scripts"
if not exist "public" mkdir "public"
if not exist "public\data" mkdir "public\data"
if not exist "public\articles" mkdir "public\articles"

REM 1) Escrever scripts\generate-articles-from-pdfs.mjs (conteudo embarcado)
set "_MJS_TARGET=scripts\generate-articles-from-pdfs.mjs"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$c = @'
// scripts/generate-articles-from-pdfs.mjs
// Simple scanner: walks public/articles and writes public/data/articles.json
// No PDF parsing; just metadata from filenames and file stats.

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'public', 'articles');
const OUT_DIR = path.join(ROOT, 'public', 'data');
const OUT_FILE = path.join(OUT_DIR, 'articles.json');

function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function slugify(name) {
  const base = name.replace(/\.[^.]+$/, '');
  return base
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function humanTitle(name) {
  const base = name.replace(/\.[^.]+$/, '');
  const cleaned = base.replace(/[_\-]+/g, ' ').trim();
  return cleaned.replace(/\s+/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
}

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && /\.pdf$/i.test(entry.name)) {
        const relFromPublic = path.relative(path.join(ROOT, 'public'), full).replace(/\\/g, '/');
        const stat = fs.statSync(full);
        out.push({
          title: humanTitle(entry.name),
          slug: slugify(entry.name),
          publicPath: '/' + relFromPublic,
          file: relFromPublic,
          size: stat.size,
          mtime: stat.mtime.toISOString(),
        });
      }
    }
  }
  return out.sort((a,b)=> a.title.localeCompare(b.title, 'pt-BR'));
}

function main() {
  ensureDir(OUT_DIR);
  ensureDir(ARTICLES_DIR);
  const items = walk(ARTICLES_DIR);
  const json = { generatedAt: new Date().toISOString(), count: items.length, items };
  fs.writeFileSync(OUT_FILE, JSON.stringify(json, null, 2));
  console.log(`[PDF-AUTO v2] Gerado ${OUT_FILE} com ${items.length} itens.`);
}

try { main(); } catch (err) {
  console.error('[PDF-AUTO v2] Falhou:', err?.stack || err);
  process.exitCode = 1;
}
'@; ^
[System.IO.File]::WriteAllText('%_MJS_TARGET%', $c, New-Object System.Text.UTF8Encoding($false))"

if errorlevel 1 (
  echo [ERRO] Nao foi possivel escrever %_MJS_TARGET%.
  goto :END
)

echo [OK] Gravado %_MJS_TARGET%

REM 2) Atualizar package.json -> scripts.prebuild
if not exist "package.json" (
  echo [ERRO] package.json nao encontrado. Rode este .bat na raiz do projeto.
  goto :END
)

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$p = Get-Content 'package.json' -Raw | ConvertFrom-Json; ^
   if (-not $p.scripts) { $p | Add-Member -NotePropertyName scripts -NotePropertyValue @{} }; ^
   $p.scripts.prebuild = 'node scripts/generate-articles-from-pdfs.mjs'; ^
   ($p | ConvertTo-Json -Depth 20) | Out-File -FilePath 'package.json' -Encoding utf8"

if errorlevel 1 (
  echo [ERRO] Falha ao atualizar package.json
  goto :END
) else (
  echo [OK] package.json atualizado (scripts.prebuild)
)

REM 3) Rodar prebuild e mostrar quantidade
call npm run prebuild
if errorlevel 1 goto :END

node -e "const fs=require('fs');let n=0;try{const j=JSON.parse(fs.readFileSync('public/data/articles.json','utf8')); n=j.count||j.items?.length||0;}catch{} console.log('Itens no JSON:', n);"

echo === FIM BUILD 1 v2 ===
goto :EOF

:END
echo === FIM (com erros) ===
exit /b 1
