// app/post/[id]/page.tsx
import type { Metadata } from "next";

// ---- tipos ----
type IGItem = {
  id: string;
  caption?: string | null;
  username?: string | null;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string | null;
  thumbnail_url?: string | null;
  permalink?: string | null;
  timestamp?: string | null;
};

// ---- fetch seguro (server) ----
async function fetchPost(id: string): Promise<IGItem | null> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  try {
    // tenta endpoint por id
    const byId = await fetch(`${base}/api/instagram?id=${id}`, { next: { revalidate: 60 } });
    if (byId.ok) {
      const data = await byId.json();
      // alguns handlers retornam { item }, outros { items }
      const item: IGItem | undefined = (data?.item as IGItem) || (data?.items || []).find((x: IGItem) => x.id === id);
      if (item) return item;
    }
    // fallback: pega lista pequena e filtra (garante que não quebra)
    const list = await fetch(`${base}/api/instagram?limit=12`, { next: { revalidate: 60 } });
    if (list.ok) {
      const data = await list.json();
      const found: IGItem | undefined = (data?.items || []).find((x: IGItem) => x.id === id);
      if (found) return found;
    }
  } catch {
    // silencia: vamos tratar com notFound visual
  }
  return null;
}

// ---- helpers ----
function firstSentence(text?: string | null) {
  if (!text) return "";
  const t = text.trim();
  const cut = t.split(/(?<=[\.!\?])\s+/)[0]; // primeira frase até ., ! ou ?
  return cut || t;
}

function fmtDate(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

// ---- SEO dinâmico ----
export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const item = await fetchPost(params.id);
  const titleBase = firstSentence(item?.caption) || "Post VR Abandonada";
  const desc = item?.caption?.slice(0, 160) || "Post do projeto VR Abandonada";
  const img = item?.media_type === "VIDEO" ? item?.thumbnail_url : item?.media_url;

  return {
    title: titleBase,
    description: desc,
    openGraph: {
      title: titleBase,
      description: desc,
      type: "article",
      images: img ? [{ url: img }] : undefined,
    },
    alternates: {
      canonical: `/post/${params.id}`,
    },
  };
}

// ---- página (server component) ----
export default async function PostPage({ params }: { params: { id: string } }) {
  const item = await fetchPost(params.id);

  if (!item) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-semibold mb-2">Post não encontrado</h1>
        <p className="text-neutral-400">Talvez o conteúdo tenha sido removido ou o ID esteja incorreto.</p>
      </main>
    );
  }

  const title = firstSentence(item.caption) || "Post VR Abandonada";
  const date = fmtDate(item.timestamp);
  const by = item.username ? `@${item.username}` : "VR Abandonada";
  const mediaUrl =
    item.media_type === "VIDEO" ? (item.media_url || item.thumbnail_url) : item.media_url;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <a href="/" className="text-sm text-blue-400 hover:underline">← Voltar</a>

      <h1 className="text-3xl font-bold mt-3 mb-1">{title}</h1>
      {date && <p className="text-sm text-neutral-400 mb-4">Publicado em {date} · {by}</p>}

      <article className="space-y-4">
        {item.media_type === "VIDEO" ? (
          <video
            className="w-full rounded-lg border border-neutral-800"
            src={item.media_url ?? undefined}
            controls
            playsInline
          />
        ) : mediaUrl ? (
          <img
            className="w-full rounded-lg border border-neutral-800"
            src={mediaUrl}
            alt={title}
            loading="eager"
          />
        ) : null}

        {item.caption && (
          <p className="whitespace-pre-wrap leading-relaxed text-neutral-200">{item.caption}</p>
        )}

        {item.permalink && (
          <p className="text-sm text-neutral-400">
            Fonte original:{" "}
            <a className="underline" href={item.permalink} target="_blank" rel="noopener noreferrer">
              ver no Instagram
            </a>
          </p>
        )}
      </article>
    </main>
  );
}