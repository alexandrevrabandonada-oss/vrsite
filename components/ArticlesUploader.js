'use client';

import { useRef, useState } from 'react';

export default function ArticlesUploader(){
  const ref = useRef(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function onUpload(e){
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setStatus('Enviando...');
    try{
      const fd = new FormData();
      fd.append('file', file, file.name);
      const res = await fetch('/api/artigos/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        setStatus(json.error || 'Erro no upload');
      } else {
        setStatus(`OK: adicionados ${json.added}, atualizados ${json.updated}, total ${json.total}`);
      }
    }catch(err){
      setStatus('Falha no upload');
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  }

  return (
    <div className="card" style={{padding:16}}>
      <h3 style={{marginTop:0}}>Importar artigos (.csv)</h3>
      <p style={{opacity:.85, fontSize:14, marginTop:6}}>
        Formato esperado (colunas): <code>id,title,authors,year,category,source,url,summary</code>.<br/>
        <strong>authors</strong>: separados por ponto-e-vírgula <code>;</code> (ex.: <code>A1;A2</code>).
      </p>
      <div style={{display:'flex', gap:8, alignItems:'center', flexWrap:'wrap'}}>
        <input ref={ref} type="file" accept=".csv,text/csv" onChange={onUpload} disabled={busy}/>
        <a className="btn" href="/data/articles-template.csv" download>Baixar template CSV</a>
      </div>
      {status && <p style={{marginTop:8}}>{status}</p>}
      <p style={{opacity:.75, fontSize:12, marginTop:8}}>
        Dica: para planilhas Excel, salve como <strong>CSV UTF-8</strong> e envie aqui.
      </p>
    </div>
  );
}
