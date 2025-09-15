import { NextResponse } from "next/server";

function ok(data:any, init:number=200){ return NextResponse.json(data, { status: init }); }
function bad(msg:string){ return NextResponse.json({ error: msg }, { status: 200 }); }

// Origem absoluta a partir dos headers
function getOrigin(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Mantém o comportamento atual (lista/detalhe) e adiciona:
 *   GET /api/artigos?view=1&file=URL_ABSOLUTA_PDF  -> proxy de PDF
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const view = url.searchParams.get("view");
  const file = url.searchParams.get("file");

  // ---- Proxy PDF ----
  if (view === "1" && file) {
    try {
      const upstream = await fetch(file);
      if (!upstream.ok || !upstream.body) {
        return bad(`upstream ${upstream.status}`);
      }
      return new Response(upstream.body, {
        status: 200,
        headers: {
          "Content-Type": upstream.headers.get("content-type") || "application/pdf",
          "Cache-Control": "public, max-age=600",
          "Access-Control-Allow-Origin": "*",
          "X-Content-Type-Options": "nosniff"
        },
      });
    } catch (e:any) {
      return bad(String(e?.message || e));
    }
  }

  // ---- Modo original (fallback seguro) ----
  try {
    const origin = getOrigin(req);
    const res = await fetch(`${origin}/data/articles.json`, { cache: "no-store" }).catch(() => null);
    if (res && res.ok) {
      const data = await res.json();
      return ok(data);
    }
    return ok({ items: [] }); // não quebra o site
  } catch (e:any) {
    return bad(String(e?.message || e));
  }
}
