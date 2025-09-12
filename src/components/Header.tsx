import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide">
          <Image src="/brand/logo-circle.png" alt="VR Abandonada" width={32} height={32} />
          <span>VR <span className="text-yellow-400">Abandonada</span></span>
        </Link>
        <nav className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-yellow-400">Home</Link>
          <Link href="/artigos" className="hover:text-yellow-400">Artigos</Link>
          <Link href="/contribua" className="hover:text-yellow-400">Contribua</Link>
        </nav>
      </div>
    </header>
  );
}
