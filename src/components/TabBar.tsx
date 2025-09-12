"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

const items = [
  { href: "/",         label: "Início",   icon: "🏠" },
  { href: "/posts",    label: "Posts",    icon: "📰" },
  { href: "/reels",    label: "Reels",    icon: "🎬" },
  { href: "/artigos",  label: "Artigos",  icon: "📚" },
  { href: "/mobilize", label: "Mobilize", icon: "✊" },
  { href: "/perfil",   label: "Perfil",   icon: "👤" }
];

export default function TabBar() {
  const pathname = usePathname() || "/";
  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <>
      <div className="h-16 md:hidden" aria-hidden="true" />
      <nav
        className="fixed bottom-0 inset-x-0 z-40 md:hidden
                   border-t border-neutral-800
                   bg-neutral-950/85 backdrop-blur"
        aria-label="Navegação"
      >
        <ul className="mx-auto max-w-3xl grid grid-cols-5 sm:grid-cols-6">
          {items.map((it) => {
            const active = isActive(it.href);
            return (
              <li key={it.href} className="text-center">
                <Link
                    href={it.href}
                    className={"flex flex-col items-center justify-center py-2 text-xs " +
                      (active
                        ? "text-amber-300"
                        : "text-neutral-300 hover:text-white")}
                    prefetch={true}
                >
                  <span aria-hidden="true" className="text-lg">{it.icon}</span>
                  <span>{it.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}