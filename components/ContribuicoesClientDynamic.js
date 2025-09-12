'use client';

import { useEffect, useMemo, useState } from 'react';

/** ENV públicas (aparecem no browser) */
const paypalUrl = process.env.NEXT_PUBLIC_PAYPAL_DONATE_URL || '';
const pixKey = process.env.NEXT_PUBLIC_PIX_KEY || '';
const pixName = (process.env.NEXT_PUBLIC_PIX_NAME || 'ALEXANDRE CAMPOS INACIO DA').slice(0,25);
const pixCity = (process.env.NEXT_PUBLIC_PIX_CITY || 'VOLTA REDONDA').slice(0,15);
const defaultTxid = (process.env.NEXT_PUBLIC_PIX_TXID || 'SITEVR').slice(0,25);

/** Helpers EMV/BRCode */
function emvKV(id, value){ const len = String(value.length).padStart(2,'0'); return `${id}${len}${value}`; }
function crc16(payload){
  let crc = 0xFFFF;
  for (let i=0;i<payload.length;i++){
    crc ^= payload.charCodeAt(i) << 8;
    for (let j=0;j<8;j++){
      if (crc & 0x8000) crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      else crc = (crc << 1) & 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
function buildPixPayload({ key, name, city, txid, amount }){
  // Merchant Account Info (26): GUI + chave (01)
  const gui = emvKV('00','BR.GOV.BCB.PIX');
  const keyKV = emvKV('01', key);
  const mai = emvKV('26', gui + keyKV);

  const parts = [
    emvKV('00','01'),     // Payload Format Indicator
    emvKV('01','11'),     // Static
    mai,
    emvKV('52','0000'),   // MCC
    emvKV('53','986'),    // BRL
  ];
  if (amount && Number(amount) > 0){
    const val = Number(amount).toFixed(2); // ponto decimal
    parts.push(emvKV('54', String(val)));
  }
  parts.push(
    emvKV('58','BR'),
    emvKV('59', name.slice(0,25)),
    emvKV('60', city.slice(0,15)),
    emvKV('62', emvKV('05', txid.slice(0,25)))
  );

  const partial = parts.join('') + '6304'; // 63 (CRC) length 04, to be filled
  const crc = crc16(partial);
  return partial + crc;
}

export default function ContribuicoesClient(){
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState(defaultTxid);
  const [copied, setCopied] = useState(false);

  const payload = useMemo(()=> buildPixPayload({
    key: pixKey, name: pixName, city: pixCity, txid, amount
  }), [amount, txid, pixKey, pixName, pixCity]);

  const qrUrl = useMemo(()=> {
    // Usa um gerador público de QR (sem dependências). Se offline, o <img> falha silenciosamente.
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(payload)}`;
  }, [payload]);

  async function copyPayload(){
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(()=>setCopied(false), 2000);
    } catch {}
  }

  function preset(v){ setAmount(String(v)); }

  return (
    <section>
      <h1 className="title">Contribuições</h1>
      <p>Ajude a manter o projeto. Toda contribuição é bem-vinda 🙏</p>

      <div style={{display:'grid', gap:18, gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))'}}>
        <div className="card" style={{padding:16}}>
          <h2 style={{marginTop:0}}>Pix</h2>
          <p><strong>Chave Pix:</strong> {pixKey || 'Defina NEXT_PUBLIC_PIX_KEY no .env.local'}</p>

          <div style={{display:'grid', gap:8, gridTemplateColumns:'repeat(auto-fit,minmax(80px,1fr))'}}>
            <button className="btn" onClick={()=>preset(10)}>R$ 10</button>
            <button className="btn" onClick={()=>preset(20)}>R$ 20</button>
            <button className="btn" onClick={()=>preset(50)}>R$ 50</button>
          </div>

          <div style={{display:'grid', gap:8, marginTop:10}}>
            <label style={{opacity:.8}}>Valor customizado (R$)</label>
            <input
              aria-label="Valor em reais"
              placeholder="Ex.: 25,00"
              inputMode="decimal"
              value={amount}
              onChange={e=>{
                const v = e.target.value.replace(',', '.').replace(/[^0-9.]/g,'');
                setAmount(v);
              }}
              style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}
            />
            <label style={{opacity:.8}}>Txid (opcional)</label>
            <input
              aria-label="Txid Pix"
              value={txid}
              maxLength={25}
              onChange={e=>setTxid(e.target.value)}
              style={{padding:'10px 12px',borderRadius:8,border:'1px solid var(--border)',background:'var(--surface)',color:'var(--text)'}}
            />
          </div>

          <figure style={{margin:'12px 0 0'}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt="QR Code Pix" style={{maxWidth:'100%', borderRadius:12}} />
          </figure>

          <div style={{marginTop:12}}>
            <button className="btn" onClick={copyPayload} disabled={!pixKey}>
              {copied ? 'Copiado!' : 'Copiar código Pix'}
            </button>
            <p style={{opacity:.8, marginTop:8, fontSize:13, wordBreak:'break-all'}}>
              <strong>Payload:</strong> {payload}
            </p>
          </div>
        </div>

        <div className="card" style={{padding:16}}>
          <h2 style={{marginTop:0}}>PayPal</h2>
          <p>Use o botão para doar via PayPal.</p>
          {paypalUrl ? (
            <a className="btn" href={paypalUrl} target="_blank" rel="noopener">Doar via PayPal</a>
          ) : (
            <p style={{opacity:.8}}>Defina <code>NEXT_PUBLIC_PAYPAL_DONATE_URL</code> no <code>.env.local</code> quando tiver o link.</p>
          )}
        </div>
      </div>
    </section>
  );
}
