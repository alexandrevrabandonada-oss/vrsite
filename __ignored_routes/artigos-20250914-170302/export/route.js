import { promises as fs } from 'fs';
import path from 'path';

function toCSV(rows){
  if (!rows?.length) return '';
  const headers = ['id','title','authors','year','category','source','url','summary'];
  const esc = (v)=> {
    const s = Array.isArray(v) ? v.join('; ') : (v ?? '');
    const t = String(s);
    return /[",\n]/.test(t) ? '"' + t.replace(/"/g,'""') + '"' : t;
  };
  const h = headers.join(',');
  const body = rows.map(r => headers.map(k => esc(r[k])).join(',')).join('\n');
  return h + '\n' + body + '\n';
}

export const dynamic = 'force-dynamic';

export async function GET(){
  try{
    const filePath = path.join(process.cwd(), 'public', 'data', 'articles.json');
    const text = await fs.readFile(filePath, 'utf-8');
    const items = JSON.parse(text);
    const csv = toCSV(items);
    return new Response(csv, {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': 'attachment; filename="artigos-base-completa.csv"'
      }
    });
  }catch(err){
    return new Response('Erro ao gerar CSV', { status: 500 });
  }
}
