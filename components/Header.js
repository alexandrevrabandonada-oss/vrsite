'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header(){
  const pathname = usePathname();
  const isActive = (href) => pathname === href;
  return (
    <header className="site">
      <div className="container">
        <nav className="nav">
          <div className="brand">
            <span className="dot" />
            <span>VR Abandonada</span>
          </div>
          <div className="links" role="navigation" aria-label="Principal">
            <Link href="/" aria-current={isActive('/') ? 'page' : undefined}>Início</Link>
            <Link href="/artigos" aria-current={isActive('/artigos') ? 'page' : undefined}>Artigos</Link>
            <Link href="/loja" aria-current={isActive('/loja') ? 'page' : undefined}>Loja</Link>
            <Link href="/contribuicoes" aria-current={isActive('/contribuicoes') ? 'page' : undefined}>Contribuições</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
