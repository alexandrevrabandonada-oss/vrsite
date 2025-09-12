'use client';

import { useEffect, useState } from 'react';

const paypalUrl = process.env.NEXT_PUBLIC_PAYPAL_DONATE_URL || '';
const pixKey = process.env.NEXT_PUBLIC_PIX_KEY || '';

async function fetchPixPayload() {
  try {
    const res = await fetch('/data/pix-payload.txt', { cache: 'no-store' });
    if (!res.ok) return '';
    return await res.text();
  } catch {
    return '';
  }
}

export default function ContribuicoesClient(){
  const [payload, setPayload] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPixPayload().then(setPayload);
  }, []);

  async function copyPayload(){
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload.trim());
      setCopied(true);
      setTimeout(()=>setCopied(false), 2000);
    } catch {}
  }

  return (
    <section>
      <h1 className="title">Contribuições</h1>
      <p>Ajude a manter o projeto. Toda contribuição é bem-vinda 🙏</p>

      <div style={{display:'grid', gap:18, gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))'}}>
        <div className="card" style={{padding:16}}>
          <h2 style={{marginTop:0}}>Pix</h2>
          <p><strong>Chave Pix:</strong> {pixKey || 'Defina NEXT_PUBLIC_PIX_KEY no .env.local'}</p>
          <figure style={{margin:0}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/pix-qr.png" alt="QR Code PIX" style={{maxWidth:'100%', borderRadius:12}}/>
          </figure>
          <div style={{marginTop:12}}>
            <button className="btn" onClick={copyPayload} disabled={!payload}>
              {copied ? 'Copiado!' : 'Copiar código Pix'}
            </button>
            {!payload && (
              <p style={{opacity:.8, marginTop:8, fontSize:14}}>
                Para ativar o botão, coloque <code>public/data/pix-payload.txt</code> no projeto.
              </p>
            )}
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
