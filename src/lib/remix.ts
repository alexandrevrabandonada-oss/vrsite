export type RemixInput = {
  title?: string;
  summary?: string;
  region?: string;
  url?: string;
};

const STOP = new Set([
  "a","as","o","os","de","da","do","das","dos","e","ou","um","uma","uns","umas",
  "para","pra","no","na","nos","nas","em","com","por","sem","sobre","que","se",
  "ao","aos","à","às","é","foi","vai","ser"
]);

function words(x?: string) {
  return (x||"")
    .normalize("NFD").replace(/[̀-ͯ]/g,"")
    .toLowerCase()
    .match(/[a-z0-9]+/g) || [];
}

function unique<T>(arr: T[]): T[] {
  const s = new Set<T>(); const out: T[] = [];
  for (const v of arr) if (!s.has(v)) { s.add(v); out.push(v); }
  return out;
}

function hashTagsFrom(text?: string, region?: string) {
  const core = words(text).filter(w => w.length > 2 && !STOP.has(w));
  const top = unique(core).slice(0, 6).map(w => "#" + w);
  const base = [
    "#trabalho","#direitos","#memoria","#resistencia","#justicasocial"
  ];
  const reg = region ? ["#" + region.replace(/\s+/g,"")] : [];
  return unique([...top, ...reg, ...base]).slice(0, 10);
}

function punchTitle(t?: string) {
  const base = (t||"").trim();
  if (!base) return "Veja isso!";
  const variants = [
    `ATENÇÃO: ${base}!`,
    `Você viu? ${base}`,
    `Importante: ${base}`,
    `Não deixe passar: ${base}`,
    `${base} - entenda em 30s`,
  ];
  return variants[Math.floor(Math.random()*variants.length)];
}

function shortHook(t?: string, s?: string) {
  const line = (t || s || "Veja e compartilhe.").trim();
  const add = ["🔥","👉","⚠️","📢","💥","✅"];
  return `${add[Math.floor(Math.random()*add.length)]} ${line}`;
}

function clamp(str: string, max: number) {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + ".";
}

export function makeRemix(input: RemixInput) {
  const title = (input.title||"").trim();
  const summary = (input.summary||"").trim();
  const url = (input.url||"").trim();
  const region = (input.region||"Volta Redonda");

  const hashtags = hashTagsFrom(`${title} ${summary}`, region);

  const tweet = clamp(
    [punchTitle(title), summary, hashtags.slice(0,4).join(" "), url].filter(Boolean).join(" - "),
    280
  );

  const insta = [
    shortHook(title, summary),
    "",
    clamp(summary || "Compartilhe e marque alguém que precisa ver.", 400),
    "",
    hashtags.join(" "),
  ].join("\n");

  const tiktok = clamp(`${shortHook(title, summary)}\n${hashtags.slice(0,3).join(" ")}`, 150);

  const memeTop = punchTitle(title).toUpperCase();
  const memeBottom = (summary || "COMPARTILHE").toUpperCase();

  const thumb = clamp((title || "Destaque") + " | COMPARTILHE", 60);

  return {
    tweet,
    instagram: insta,
    tiktok,
    hashtags,
    meme: { top: memeTop, bottom: memeBottom },
    thumbnailText: thumb,
    suggestions: [
      "Use fonte bold e alto contraste na arte.",
      "Teste duas versões: uma direta e outra irônica.",
      "Feche com CTA claro (compartilhe, assine, participe).",
    ]
  };
}
