'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function ArticleBadge({ category }){
  const map = {
    historia: { label: 'História', bg: 'rgba(255,165,0,0.15)', fg: '#A65B00' },
    poluicao: { label: 'Poluição', bg: 'rgba(220,20,60,0.15)', fg: '#8B0000' },
    educacao: { label: 'Educação', bg: 'rgba(65,105,225,0.15)', fg: '#1E3A8A' },
    sociedade: { label: 'Sociedade', bg: 'rgba(34,197,94,0.15)', fg: '#166534' },
  };
  const x = map[category] || { label: 'Geral', bg: 'rgba(100,100,100,0.15)', fg: '#333' };
  return (
    <span style={{background:x.bg,color:x.fg,padding:'4px 8px',borderRadius:999,fontSize:12,fontWeight:700}}>
      {x.label}
    </span>
  );
}

function SearchBar({ value, onChange, inputRef }){
  const { q='', cat='', year='' } = value || {};
  return (
    <div style={{display:'grid', gap:10, gridTemplateColumns:'1fr 180px 120px', margin:'12px 0 18px'}} role="search">
      <input ref={inputRef} aria-label="Buscar" placeholder="Buscar por título, autor ou periódico..." value={q} onChange={e=> onChange({ q:e.target.value, cat, year })} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}/>
      <select aria-label="Categoria" value={cat} onChange={e=> onChange({ q, cat:e.target.value, year })} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}>
        <option value="">Todas as áreas</option>
        <option value="historia">História</option>
        <option value="poluicao">Poluição</option>
        <option value="educacao">Educação</option>
        <option value="sociedade">Sociedade</option>
      </select>
      <input aria-label="Ano" placeholder="Ano" inputMode="numeric" value={year} onChange={e=>{ const v=e.target.value.replace(/[^0-9]/g,''); onChange({ q, cat, year:v }); }} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}/>
    </div>
  );
}

function Card({ it, q }){
  function highlight(text=''){
    if (!q) return text;
    const t = String(text);
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return t;
    return (<>{t.slice(0,i)}<mark>{t.slice(i,i+q.length)}</mark>{t.slice(i+q.length)}</>);
  }
  const href = it.id ? `/artigos/${it.id}` : (it.url || '#');
  const internal = Boolean(it.id);

  return (
    <div className="card">
      <figure style={{aspectRatio:'4/2'}}>
        <figcaption style={{padding:'12px 14px'}}>
          <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',marginBottom:6}}>
            <ArticleBadge category={it.category} />
            <span style={{opacity:.7, fontSize:12}}>{it.year} • {it.source}</span>
          </div>
          <div style={{fontWeight:700, marginBottom:6}}>
            {internal ? (
              <Link href={href} className="link">{highlight(it.title)}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener" className="link">{highlight(it.title)}</a>
            )}
          </div>
          <div style={{opacity:.9, marginTop:8, fontSize:14}}>{highlight(it.summary)}</div>

          <div style={{display:'flex', gap:8, marginTop:10, flexWrap:'wrap'}}>
            {internal ? (
              <Link href={href} className="btn">Abrir detalhe</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener" className="btn">Ler completo</a>
            )}
            {it.url && internal && (
              <a href={it.url} target="_blank" rel="noopener" className="btn" style={{opacity:.9}}>Ler no periódico</a>
            )}
          </div>
        </figcaption>
      </figure>
    </div>
  );
}

// helper para CSV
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

export default function ArtigosList(){
  const router = useRouter();
  const search = useSearchParams();

  const [filters, setFilters] = useState({ q:'', cat:'', year:'' });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const inputRef = useRef(null);

  // Atalho "/" foca a busca
  useEffect(()=>{
    function onKey(e){
      const targetTag = (e.target?.tagName || '').toLowerCase();
      const typingInField = ['input','textarea','select'].includes(targetTag) || e.ctrlKey || e.metaKey || e.altKey;
      if (!typingInField && e.key === '/'){
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return ()=> window.removeEventListener('keydown', onKey);
  }, []);

  // On mount: hydrate filters from URL
  useEffect(()=>{
    const q = search.get('q') || '';
    const cat = search.get('cat') || '';
    const year = search.get('year') || '';
    setFilters({ q, cat, year });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When filters change: push to URL (shallow)
  useEffect(()=>{
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.cat) params.set('cat', filters.cat);
    if (filters.year) params.set('year', filters.year);
    const qs = params.toString();
    router.replace(qs ? `/artigos?${qs}` : '/artigos');
  }, [filters, router]);

  // Load items
  const load = async ()=>{
    try{
      setLoading(true);
      setInfo('Carregando...');
      const res = await fetch('/api/artigos', { cache: 'no-store' });
      const json = await res.json();
      setItems(json.items || []);
      setInfo(`Carregado ${json.items?.length ?? 0} artigos.`);
      setError('');
    }catch(e){
      setError('Falha ao carregar artigos.');
      setInfo('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ load(); }, []);

  const list = useMemo(()=>{
    return items.filter(it => {
      if (filters.cat && it.category !== filters.cat) return false;
      if (filters.year && String(it.year) !== String(filters.year)) return false;
      if (filters.q){
        const q = filters.q.toLowerCase();
        const hay = [it.title, it.summary, it.source, ...(it.authors||[])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, filters]);

  // Exportar CSV (filtrado)
  function exportCSV(){
    const csv = toCSV(list);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'artigos-filtrados.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function clearFilters(){
    setFilters({ q:'', cat:'', year:'' });
  }

  return (
    <div>
      <SearchBar value={filters} onChange={setFilters} inputRef={inputRef} />

      <div style={{display:'flex', gap:8, alignItems:'center', margin:'-4px 0 10px', flexWrap:'wrap'}}>
        <button className="btn" onClick={load} disabled={loading}>Recarregar lista</button>
        <button className="btn" onClick={exportCSV} disabled={!list.length}>Exportar CSV (filtrado)</button>
        <a className="btn" href="/api/artigos/export">Exportar tudo (CSV)</a>
        <button className="btn" onClick={clearFilters} disabled={!filters.q && !filters.cat && !filters.year}>Limpar filtros</button>
        <span aria-live="polite" style={{opacity:.8, fontSize:13}}>{loading ? 'Carregando…' : (error || info)}</span>
      </div>

      {loading && <p>Carregando...</p>}
      {error && !loading && <p>{error}</p>}

      {!loading && !error && (
        <div className="grid">
          {list.map(it => <Card key={it.id || it.url} it={it} q={filters.q} />)}
        </div>
      )}

      {!loading && !error && list.length === 0 && <p>Nenhum artigo encontrado para os filtros aplicados.</p>}
    </div>
  );
}
