import Link from "next/link";
import * as React from "react";

export type ArticleItem = {
  slug?: string;
  title?: string;
  summary?: string;
  year?: string | number;
  author?: string;
  tags?: string[];
};

export default function ArticleCard({ item }: { item: ArticleItem }) {
  const slug = item.slug || "";
  return (
    <article className="flex flex-col rounded-xl border bg-white p-4 shadow-sm">
      <h3 className="text-lg font-semibold">{item.title || "Sem título"}</h3>
      <p className="mt-1 text-sm text-gray-600">
        {item.author}
        {item.year ? ` • ${item.year}` : ""}
      </p>
      {item.summary ? (
        <p className="mt-3 text-sm text-gray-800 line-clamp-3">{item.summary}</p>
      ) : null}
      <div className="mt-4">
        <Link
          href={`/artigos/${slug}`}
          className="inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
        >
          Ler mais
        </Link>
      </div>
    </article>
  );
}
