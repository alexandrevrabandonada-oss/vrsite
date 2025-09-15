import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

function parseCSV(text){
  // Very small CSV parser: supports quoted fields and commas; no newlines inside quotes.
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++){
    const line = lines[i];
    const cells = [];
    let cur = '';
    let inQ = false;
    for (let j = 0; j < line.length; j++){
      const ch = line[j];
      if (ch === '"'){
        if (inQ && line[j+1] === '"'){ cur += '"'; j++; }
        else inQ = !inQ;
      } else if (ch === ',' && !inQ){
        cells.push(cur); cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur);
    const obj = {};
    headers.forEach((h, idx) => obj[h] = (cells[idx] ?? '').trim());
    rows.push(obj);
  }
  return rows;
}

export async function POST(req){
  try {
    if (process.env.VERCEL){
      return new Response(JSON.stringify({ error: 'Upload desativado em produção (filesystem somente leitura). Faça o upload localmente e faça deploy do JSON atualizado.' }), { status: 405 });
    }

    const ct = req.headers.get('content-type') || '';
    if (!ct.includes('multipart/form-data')){
      return new Response(JSON.stringify({ error: 'Envie como multipart/form-data com campo "file".' }), { status: 400 });
    }

    const form = await req.formData();
    const file = form.get('file');
    if (!file){
      return new Response(JSON.stringify({ error: 'Arquivo não encontrado no campo "file".' }), { status: 400 });
    }
    const text = await file.text();
    const rows = parseCSV(text);

    // Expected headers: id,title,authors,year,category,source,url,summary
    const normalized = rows.map(r => ({
      id: (r.id || '').trim(),
      title: (r.title || '').trim(),
      authors: (r.authors || '').split(';').map(s => s.trim()).filter(Boolean),
      year: Number(r.year || '0'),
      category: (r.category || '').trim(),
      source: (r.source || '').trim(),
      url: (r.url || '').trim(),
      summary: (r.summary || '').trim(),
    })).filter(x => x.id && x.title);

    const filePath = path.join(process.cwd(), 'public', 'data', 'articles.json');
    let current = [];
    try {
      const curText = await fs.readFile(filePath, 'utf-8');
      current = JSON.parse(curText);
    } catch {}

    // Merge by id (replace existing with same id, else push)
    const map = new Map(current.map(x => [x.id, x]));
    let added = 0, updated = 0;
    for (const x of normalized){
      if (map.has(x.id)){ updated++; map.set(x.id, { ...map.get(x.id), ...x }); }
      else { added++; map.set(x.id, x); }
    }
    const merged = Array.from(map.values());

    await fs.writeFile(filePath, JSON.stringify(merged, null, 2), 'utf-8');

    return new Response(JSON.stringify({ ok: true, added, updated, total: merged.length }), { headers: { 'content-type': 'application/json' } });
  } catch (err){
    return new Response(JSON.stringify({ error: 'Falha ao processar upload', detail: String(err) }), { status: 500 });
  }
}
