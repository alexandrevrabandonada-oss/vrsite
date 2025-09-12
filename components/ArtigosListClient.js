'use client';

import { useMemo, useState } from 'react';

function SearchBar({ onChange }){
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [year, setYear] = useState('');

  return (
    <div style={{display:'grid', gap:10, gridTemplateColumns:'1fr 180px 120px', margin:'12px 0 18px'}} role="search">
      <input aria-label="Buscar" placeholder="Buscar por título, autor ou periódico..." value={q} onChange={e=>{ setQ(e.target.value); onChange({ q:e.target.value, cat, year }); }} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}/>
      <select aria-label="Categoria" value={cat} onChange={e=>{ setCat(e.target.value); onChange({ q, cat:e.target.value, year }); }} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}>
        <option value="">Todas as áreas</option>
        <option value="historia">História</option>
        <option value="poluicao">Poluição</option>
        <option value="educacao">Educação</option>
        <option value="sociedade">Sociedade</option>
      </select>
      <input aria-label="Ano" placeholder="Ano" inputMode="numeric" value={year} onChange={e=>{ const v=e.target.value.replace(/[^0-9]/g,''); setYear(v); onChange({ q, cat, year:v }); }} style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}/>
    </div>
  );
}

function Card({ it, q }){
  function highlight(text){
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return text;
    return (<>{text.slice(0,i)}<mark>{text.slice(i,i+q.length)}</mark>{text.slice(i+q.length)}</>);
  }
  return (
    <a className="card" href={it.url} target="_blank" rel="noopener">
      <figure style={{aspectRatio:'4/2'}}>
        <figcaption style={{padding:'12px 14px'}}>
          <div style={{fontWeight:700, marginBottom:6}}>{highlight(it.title)}</div>
          <div style={{opacity:.8, fontSize:14}}>{(it.authors||[]).join(', ')} • {it.year} • {it.source}</div>
          <div style={{opacity:.9, marginTop:8, fontSize:14}}>{highlight(it.summary || '')}</div>
        </figcaption>
      </figure>
    </a>
  );
}

export default function ArtigosList({ initialItems }){
  const [filters, setFilters] = useState({ q:'', cat:'', year:'' });
  const list = useMemo(()=> initialItems.filter(it => {
      if (filters.cat && it.category !== filters.cat) return false;
      if (filters.year && String(it.year) !== String(filters.year)) return false;
      if (filters.q){
        const q = filters.q.toLowerCase();
        const hay = [it.title, it.summary, it.source, ...(it.authors||[])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
  , [initialItems, filters]);

  return (
    <div>
      <SearchBar onChange={setFilters} />
      <div className="grid">
        {list.map(it => <Card key={it.id} it={it} q={filters.q} />)}
      </div>
      {list.length === 0 && <p>Nenhum artigo encontrado para os filtros aplicados.</p>}
    </div>
  );
}
