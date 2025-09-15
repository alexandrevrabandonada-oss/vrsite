"use client";
import Image from "next/image";
import Link from "next/link";

export type Post = {
  id: string;
  title?: string;
  caption?: string;
  excerpt?: string;
  type?: "video" | "image" | string;
  image?: string;
  permalink?: string;
};

function MediaBadge({ kind }: { kind?: string }) {
  const label = kind === "video" ? "Vídeo" : kind === "image" ? "Imagem" : "Post";
  return (
    <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ring-white/10 bg-white/5">
      {label}
    </span>
  );
}

export default function PostCard({ post }: { post: Post }) {
  const href = `/posts/${post.id}`;
  const title = post.title || post.caption || "post";
  const desc =
    post.excerpt ||
    (post.caption ? post.caption.slice(0, 140) + (post.caption.length > 140 ? "..." : "") : "");

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white/3 ring-1 ring-white/10 hover:ring-white/20 transition">
      <Link href={href} className="absolute inset-0" aria-label={title} />
      {/* Thumb */}
      <div className="relative h-40 w-full overflow-hidden bg-black/20">
        {post.image ? (
          <Image
            src={post.image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/40 text-sm">
            sem imagem
          </div>
        )}
        <div className="absolute left-3 top-3">
          <MediaBadge kind={post.type} />
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="text-base font-semibold leading-5 text-white line-clamp-2">{title}</h3>
        {desc && <p className="mt-2 text-sm text-white/70 line-clamp-3">{desc}</p>}

        <div className="mt-3 flex items-center gap-3">
          <Link
            href={href}
            className="text-xs font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4"
          >
            Abrir
          </Link>
          {post.permalink && (
            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-white/60 hover:text-white/80"
            >
              Instagram ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}