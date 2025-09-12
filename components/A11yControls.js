'use client';

import { useEffect, useState } from 'react';

export default function A11yControls(){
  const [fontScale, setFontScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(()=>{
    const savedScale = parseFloat(localStorage.getItem('fontScale') || '1');
    const savedHC = localStorage.getItem('highContrast') === '1';
    setFontScale(savedScale);
    setHighContrast(savedHC);
    apply(savedScale, savedHC);
  },[]);

  function apply(scale, hc){
    document.documentElement.style.setProperty('--text-zoom', String(scale));
    document.body.style.fontSize = `${16*scale}px`;
    document.body.classList.toggle('hc', hc);
    if (hc){
      document.documentElement.style.setProperty('--bg', '#000');
      document.documentElement.style.setProperty('--surface', '#000');
      document.documentElement.style.setProperty('--surface-2', '#000');
      document.documentElement.style.setProperty('--text', '#fff');
      document.documentElement.style.setProperty('--border', '#444');
      document.documentElement.style.setProperty('--accent', '#ffff00');
      document.documentElement.style.setProperty('--accent-2', '#00ffff');
    } else {
      // reset by reloading variables via attribute change
      document.documentElement.setAttribute('data-theme', 'default');
    }
  }

  function inc(){ const v=Math.min(1.5, +(fontScale+0.1).toFixed(2)); setFontScale(v); localStorage.setItem('fontScale', String(v)); apply(v, highContrast); }
  function dec(){ const v=Math.max(0.9, +(fontScale-0.1).toFixed(2)); setFontScale(v); localStorage.setItem('fontScale', String(v)); apply(v, highContrast); }
  function toggleHC(){ const v=!highContrast; setHighContrast(v); localStorage.setItem('highContrast', v?'1':'0'); apply(fontScale, v); }

  useEffect(()=>{
    function onKey(e){
      if (e.altKey && e.key === '+') { e.preventDefault(); inc(); }
      if (e.altKey && e.key === '-') { e.preventDefault(); dec(); }
      if (e.altKey && (e.key.toLowerCase() === 'h')) { e.preventDefault(); toggleHC(); }
    }
    window.addEventListener('keydown', onKey);
    return ()=>window.removeEventListener('keydown', onKey);
  },[fontScale, highContrast]);

  return (
    <div className="a11y-bar" role="region" aria-label="Acessibilidade">
      <span style={{opacity:.8}}>Acessibilidade:</span>
      <button onClick={dec} aria-label="Diminuir fonte (Alt -)">A−</button>
      <button onClick={inc} aria-label="Aumentar fonte (Alt +)">A+</button>
      <button onClick={toggleHC} aria-pressed={highContrast} aria-label="Alto contraste (Alt H)">{highContrast?'Contraste: ON':'Contraste: OFF'}</button>
    </div>
  );
}
