"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/artigos", label: "Artigos" },
  { href: "/contribua", label: "Contribua" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          VR • Memória & Direitos
        </Link>
        <ul className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={
                    "rounded px-3 py-1.5 hover:bg-gray-100 " +
                    (active ? "bg-gray-900 text-white hover:bg-gray-900" : "")
                  }
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
