import { getBaseUrl } from "@/src/lib/http";
import ClientGrid from "./ClientGrid";

type IGItem = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp?: string;
};

type ApiResponse = {
  items: IGItem[];
  paging?: { next?: string; cursors?: { after?: string } };
};

async function fetchList(limit = 12): Promise<ApiResponse> {
  const base = getBaseUrl();
  const url = new URL(`${base}/api/instagram`);
  url.searchParams.set("limit", String(limit));
  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  if (!res.ok) return { items: [] };
  const data = await res.json();
  return {
    items: Array.isArray(data?.items) ? data.items : [],
    paging: data?.paging || {}
  };
}

export default async function PostsPage() {
  const { items, paging } = await fetchList(12);
  const after = paging?.cursors?.after ?? "";

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Todos os posts</h1>
        <p className="text-sm text-gray-500">Explore as publicações do VR Abandonada</p>
      </header>

      <ClientGrid initialItems={items} initialAfter={after} />
    </main>
  );
}