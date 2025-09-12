// app/page.tsx
export default function Home() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">VR Abandonada</h1>
      <p className="text-neutral-300 mb-6">
        Bem-vindo! Acesse o <a className="underline" href="/posts">feed de posts</a>.
      </p>
    </main>
  );
}