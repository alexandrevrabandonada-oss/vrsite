import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-neutral-950 text-neutral-100">
        <header className="max-w-6xl mx-auto px-4 py-4">
          <a href="/" className="text-xl font-bold">VR Abandonada</a>
          <nav className="mt-2 text-sm">
            <a className="underline mr-4" href="/posts">Posts</a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
