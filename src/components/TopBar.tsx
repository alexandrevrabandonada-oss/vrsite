"use client";
import * as React from "react";
import Link from "next/link";

export default function TopBar() {
  return (
    <header className="vr-topbar border-b border-neutral-800/60 bg-neutral-950/70 backdrop-blur supports-[backdrop-filter]:bg-neutral-950/60">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="brand flex items-center gap-2">
          <img
            src="/brand/logo-vr.png"
            alt="VR Abandonada"
            className="h-8 w-auto"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <span className="text-base font-semibold tracking-wide">VR Abandonada</span>
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm text-neutral-300">
          <Link href="/posts" className="hover:text-white">Posts</Link>
          <Link href="/reels" className="hover:text-white">Reels</Link>
          <Link href="/artigos" className="hover:text-white">Artigos</Link>
          <Link href="/mobilize" className="hover:text-white">Mobilize</Link>
        </nav>
      </div>
    </header>
  );
}