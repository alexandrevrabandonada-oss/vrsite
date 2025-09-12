'use client';
import { useEffect, useState } from 'react';
import PostCard from '@/src/components/PostCard';

type Post = {
  id: string;
  caption?: string;
  media_url: string;
  thumbnail_url?: string | null;
  media_type: 'IMAGE'|'VIDEO'|'CAROUSEL_ALBUM';
  username?: string;
  permalink?: string;
  timestamp?: string | null;
};

export default function FeedGrid({ initialLimit = 9 }: { initialLimit?: number }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function load(p = 1) {
    if (loading || done) return;
    setLoading(true);
    try {
      const limit = Math.max(3, Math.min(12, initialLimit));
      const res = await fetch(`/api/instagram?limit=${limit}`, { cache: 'no-store' });
      const json = await res.json();
      const items: Post[] = json.items || [];
      if (items.length === 0) setDone(true);
      setPosts(items);
    } catch (e) {
      setDone(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(page); /* apenas primeira página por agora */ }, []);

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map(p => (
        <PostCard key={p.id} post={p} />
      ))}
      {(!posts || posts.length === 0) && (
        <div className="text-sm text-neutral-500">Sem posts por enquanto.</div>
      )}
    </div>
  );
}
