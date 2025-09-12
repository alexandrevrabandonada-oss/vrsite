export type FeedPost = {
  id: string;
  kind: "image" | "video" | "carousel";
  src: string;
  thumb?: string;
  title?: string;
  date?: string;
};

export function toFeedPosts(resp: any): FeedPost[] {
  const items = Array.isArray(resp?.items) ? resp.items : [];
  return items.map((i: any) => ({
    id: String(i.id),
    kind:
      i.media_type === "VIDEO"
        ? "video"
        : i.media_type === "CAROUSEL_ALBUM"
        ? "carousel"
        : "image",
    src: i.media_url ?? "",
    thumb: i.thumbnail_url ?? i.media_url ?? "",
    title: (i.caption || "").split("\n")[0] || "",
    date: i.timestamp || "",
  }));
}