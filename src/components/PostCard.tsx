'use client';
import Link from 'next/link';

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

export default function PostCard({ post }: { post: Post }) {
  const title = (post.caption || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || 'Post';
  const thumb = post.thumbnail_url || post.media_url;

  return (
    <Link href={`/posts/${post.id}`} className="block rounded-xl overflow-hidden border border-white/10 hover:border-white/20">
      <div className="aspect-[9/16] bg-black/40 flex items-center justify-center overflow-hidden">
        <img src={thumb} alt={title} className="w-full h-full object-cover" />
      </div>
      <div className="p-3 text-sm">
        <div className="font-medium line-clamp-2">{title}</div>
        <div className="text-neutral-400 text-xs line-clamp-2 mt-1">{post.caption}</div>
      </div>
    </Link>
  );
}
