export default function ArticleBadge({ category }){
  const map = {
    historia: { label: 'História', bg: 'rgba(245, 158, 11, .18)', fg: '#f59e0b' },
    poluicao: { label: 'Poluição', bg: 'rgba(239, 68, 68, .18)', fg: '#ef4444' },
    educacao: { label: 'Educação', bg: 'rgba(96, 165, 250, .18)', fg: '#60a5fa' },
    sociedade: { label: 'Sociedade', bg: 'rgba(34, 197, 94, .18)', fg: '#22c55e' },
  };
  const x = map[category] || { label: 'Geral', bg: 'rgba(156,163,175,.18)', fg: '#e5e7eb' };
  return (
    <span style={{
      background:x.bg, color:x.fg, padding:'4px 8px', borderRadius:999,
      fontSize:12, fontWeight:800, letterSpacing:.2, border:'1px solid rgba(255,255,255,.08)'
    }}>
      {x.label}
    </span>
  );
}
