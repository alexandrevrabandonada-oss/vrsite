// Run with: node scripts/sanity.mjs
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const cwd = process.cwd();
const log = (m) => console.log(m);
const ok  = (m) => console.log("\x1b[32m[OK]\x1b[0m " + m);
const warn= (m) => console.log("\x1b[33m[WARN]\x1b[0m " + m);
const err = (m) => console.log("\x1b[31m[ERR]\x1b[0m " + m);

function fileExists(p) { try { fs.accessSync(p); return true; } catch { return false; } }

// 1) Env check
async function checkEnv() {
  const envPath = path.join(cwd, ".env.local");
  if (!fileExists(envPath)) {
    err(".env.local não encontrado");
    return false;
  }
  const txt = await fsp.readFile(envPath, "utf8");
  const hasUser = /INSTAGRAM_USER_ID\s*=\s*.+/i.test(txt);
  const hasToken = /INSTAGRAM_ACCESS_TOKEN\s*=\s*.+/i.test(txt);
  if (hasUser && hasToken) {
    ok("Variáveis de ambiente do Instagram presentes no .env.local");
    return true;
  } else {
    err("Faltam variáveis em .env.local (INSTAGRAM_USER_ID / INSTAGRAM_ACCESS_TOKEN)");
    return false;
  }
}

// 2) Duplicates check in /app
async function checkDuplicates() {
  const appDir = path.join(cwd, "app");
  if (!fileExists(appDir)) { warn("Pasta app/ não encontrada."); return true; }
  const exts = [".js",".jsx",".ts",".tsx"];
  const map = new Map();
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes:true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      const ext = path.extname(p);
      if (!exts.includes(ext)) continue;
      const key = p.slice(0, -ext.length).toLowerCase();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(ext);
    }
  }
  walk(appDir);
  let dup = 0;
  for (const [key, arr] of map) {
    // both .js and .ts flavors?
    const hasJs = arr.some(a => a === ".js" || a === ".jsx");
    const hasTs = arr.some(a => a === ".ts" || a === ".tsx");
    if (hasJs && hasTs) {
      dup++;
      warn("Arquivos duplicados (js/ts): " + key.replace(cwd+path.sep,""));
    }
  }
  if (dup === 0) ok("Sem duplicatas .js/.ts em app/");
  return dup === 0;
}

// 3) Instagram API route version
async function checkApiVersion() {
  const routeTs = path.join(cwd, "app","api","instagram","route.ts");
  const routeJs = path.join(cwd, "app","api","instagram","route.js");
  const route = fileExists(routeTs) ? routeTs : (fileExists(routeJs) ? routeJs : null);
  if (!route) { err("Rota /api/instagram não encontrada"); return false; }
  const txt = await fsp.readFile(route, "utf8");
  const m = txt.match(/graph\.facebook\.com\/v(\d+\.\d+)/i);
  if (!m) { warn("Não encontrei a versão do Graph na rota; verifique manualmente."); return false; }
  const ver = m[1];
  if (ver === "23.0") { ok("Instagram Graph API em v23.0"); return true; }
  warn(`Instagram Graph API está em v${ver} (esperado v23.0)`);
  return false;
}

// 4) Optional live smoke test
async function smoke() {
  try {
    const r = await fetch("http://localhost:3000/api/instagram?limit=3",{ cache:"no-store" });
    if (!r.ok) { err("Smoke: API HTTP " + r.status); return false; }
    const j = await r.json();
    if (j && Array.isArray(j.items) && j.items.length > 0) {
      ok("Smoke: API retornou " + j.items.length + " itens");
      return true;
    }
    warn("Smoke: API respondeu mas sem itens");
    return false;
  } catch (e) {
    warn("Smoke: não consegui acessar http://localhost:3000 (suba o dev server)");
    return false;
  }
}

(async () => {
  log("== Sanity checks ==");
  const a = await checkEnv();
  const b = await checkDuplicates();
  const c = await checkApiVersion();
  const d = await smoke();
  if (a && b && c) {
    ok("Tudo certo no básico.");
  }
  process.exit(0);
})();
