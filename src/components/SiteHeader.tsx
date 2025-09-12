"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import * as React from "react";

const nav = [
  { href: "/", label: "Home" },
  { href: "/artigos", label: "Artigos" },
  { href: "/contribua", label: "Contribua" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-[#0b0b0c]/80 backdrop-blur supports-[backdrop-filter]:bg-[#0b0b0c]/60">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          {/* Put your logo at public/brand/logo-circle.png */}
          <Image
            src="/brand/logo-circle.png"
            alt="VR Abandonada"
            width={34}
            height={34}
            className="rounded-full ring-1 ring-black/30"
            priority
          />
          <div className="leading-tight">
            <div className="text-sm tracking-wider text-brand-yellow">VOLTA REDONDA</div>
            <div className="text-lg font-extrabold text-white">ABANDONADA</div>
          </div>
        </Link>

        <nav className="ml-auto flex items-center gap-1">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "rounded-lg px-3 py-1.5 text-sm transition",
                  active
                    ? "bg-brand-yellow text-black font-semibold"
                    : "text-zinc-300 hover:text-white hover:bg-zinc-700/40",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
