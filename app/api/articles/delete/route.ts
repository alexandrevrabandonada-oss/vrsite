import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RemoveResult = { ok: boolean; error?: string } | boolean;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({} as any));
  const id = String((body as any)?.id ?? "");
  if (!id) {
    return NextResponse.json({ ok: false, error: "missing id" }, { status: 400 });
  }

  try {
    // tenta carregar a lib em runtime; não explode o build se o export não existir
    let mod: any = null;
    try { mod = await import("@/src/lib/articles"); } catch {}

    const fn: any =
      mod?.removeArticleSafe ??
      mod?.removeArticle ??
      mod?.default?.removeArticleSafe ??
      mod?.default?.removeArticle;

    if (typeof fn === "function") {
      const r: RemoveResult = await fn(id);
      const ok = typeof r === "boolean" ? r : !!r?.ok;
      const error = typeof r === "object" && "error" in r ? (r as any).error : undefined;
      return NextResponse.json({ ok, ...(ok ? {} : { error: error ?? "failed" }) }, { status: ok ? 200 : 500 });
    }

    return NextResponse.json({ ok: false, error: "removeArticle not available" }, { status: 501 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}