import fs from "fs";
import path from "path";
import dynamic from "next/dynamic";
import Link from "next/link";

const GaleriaGridClient = dynamic(() => import("./GaleriaGridClient"), { ssr: false });

type Media = {
  id: string;
  caption?: string;
  media_url: string;
  permalink?: string;
  timestamp?: string;
  media_type?: "IMAGE" | "CAROUSEL_ALBUM" | "VIDEO";
  local?: boolean;
};

async function fetchInstagram(): Promise<Media[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/instagram`, { cache: "no-store" });
    if (!res.ok) throw new Error("fail");
    const js = await res.json();
    const arr: any[] = js?.data || js || [];
    return arr.map((it, idx) => ({
      id: String(it.id ?? idx),
      caption: it.caption ?? "",
      media_url: it.media_url,
      permalink: it.permalink,
      timestamp: it.timestamp,
      media_type: (it.media_type ?? "IMAGE") as any,
    }));
  } catch {
    return [];
  }
}

function listLocalMedia(): Media[] {
  const pub = path.join(process.cwd(), "public");
  const root = path.join(pub, "images");
  const out: Media[] = [];
  if (!fs.existsSync(root)) return out;

  const allowed = /\.(png|jpe?g|gif|webp|mp4|mov|m4v)$/i;
  let id = 1;
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile() && allowed.test(e.name)) {
        const rel = path.relative(pub, full).replace(/\\/g, "/");
        const url = "/" + rel;
        const isVideo = /\.(mp4|mov|m4v)$/i.test(e.name);
        out.push({
          id: String(id++),
          caption: e.name,
          media_url: url,
          permalink: url,
          timestamp: "",
          media_type: isVideo ? "VIDEO" : "IMAGE",
          local: true,
        });
      }
    }
  };
  walk(root);
  return out;
}

export default async function Page() {
  // 1) tenta Instagram
  let data = await fetchInstagram();
  // 2) fallback para /public/images
  if (data.length === 0) {
    data = listLocalMedia();
  }

  // ordena mais recentes primeiro (quando houver timestamp)
  data.sort((a, b) => {
    const ta = a.timestamp ? Date.parse(a.timestamp) : 0;
    const tb = b.timestamp ? Date.parse(b.timestamp) : 0;
    return tb - ta;
  });

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Galeria</h1>
        <Link href="/" className="text-blue-600 hover:underline">Home</Link>
      </div>

      <p className="text-sm text-gray-600">
        Esta galeria usa o Instagram quando disponível e, caso contrário, faz fallback para a pasta <code>/public/images</code>.
      </p>

      <GaleriaGridClient initial={data} />
    </main>
  );
}
