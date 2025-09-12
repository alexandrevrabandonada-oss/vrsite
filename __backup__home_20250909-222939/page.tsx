import Link from "next/link";

export default function HomePage() {
  return (
    <main className="max-w-6xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">VR Abandonada</h1>
      <p className="mb-4">Feed atualizado diretamente do Instagram</p>
      <Link href="/posts" className="underline text-blue-500">Ver todos os posts</Link>
    </main>
  );
}
