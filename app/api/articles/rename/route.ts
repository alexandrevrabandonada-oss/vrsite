import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RenameResult = { ok: boolean; error?: string } | boolean;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({} as any));
  const id    = String((body as any)?.id ?? "");
  const title = String((body as any)?.title ?? "");

  if (!id || !title) {
    return NextResponse.json({ ok: false, error: "missing id or title" }, { status: 400 });
  }

  try {
    // tenta carregar a lib em runtime; não explode se o export não existir
    let mod: any = null;
    try { mod = await import("@/src/lib/articles"); } catch {}

    const fn: any =
      mod?.updateTitleSafe ??
      mod?.updateTitle ??
      mod?.default?.updateTitleSafe ??
      mod?.default?.updateTitle;

    if (typeof fn === "function") {
      const r: RenameResult = await fn(id, title);
      const ok = typeof r === "boolean" ? r : !!(r as any)?.ok;
      const error = typeof r === "object" && "error" in (r as any) ? (r as any).error : undefined;
      return NextResponse.json({ ok, ...(ok ? {} : { error: error ?? "failed" }) }, { status: ok ? 200 : 500 });
    }

    return NextResponse.json({ ok: false, error: "updateTitle not available" }, { status: 501 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}