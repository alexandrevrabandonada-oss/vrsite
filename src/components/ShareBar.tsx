
"use client";
export default function ShareBar({ url, title }: { url: string; title: string }) {
  const enc = (s: string) => encodeURIComponent(s);
  const wpp = `https://wa.me/?text=${enc(title)}%20${enc(url)}`;
  const tg = `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`;

  return (
    <div className="flex gap-2 my-3">
      <a className="px-3 py-1 rounded bg-green-600/80 hover:bg-green-600 text-white text-sm" href={wpp} target="_blank">WhatsApp</a>
      <a className="px-3 py-1 rounded bg-sky-600/80 hover:bg-sky-600 text-white text-sm" href={tg} target="_blank">Telegram</a>
      <a className="px-3 py-1 rounded bg-blue-600/80 hover:bg-blue-600 text-white text-sm" href={fb} target="_blank">Facebook</a>
      <button
        className="px-3 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-white text-sm"
        onClick={() => navigator.clipboard.writeText(url)}
      >
        Copiar link
      </button>
    </div>
  );
}
