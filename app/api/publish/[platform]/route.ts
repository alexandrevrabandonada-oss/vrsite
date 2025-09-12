import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const platform = url.pathname.split("/").filter(Boolean).pop(); // [platform]
    const body = await req.json().catch(() => ({}));

    const supported = new Set(["x","twitter","facebook","instagram","telegram"]);
    if (platform === "whatsapp") {
      return NextResponse.json({
        ok: false,
        note: "WhatsApp não expõe API pública para postar. Use o link share (wa.me) no botão de compartilhar."
      }, { status: 400 });
    }
    if (!platform || (!supported.has(platform) && platform !== "whatsapp")) {
      return NextResponse.json({ ok: false, error: "Plataforma não suportada." }, { status: 400 });
    }

    // Aqui seria a integração real. Por enquanto apenas ecoa a carga:
    const payload = {
      platform,
      mode: body?.mode || "now",        // "now" ou "schedule"
      scheduledAt: body?.scheduledAt || null,
      title: body?.title || "",
      summary: body?.summary || "",
      url: body?.url || "",
      text: body?.text || "",
      hashtags: body?.hashtags || [],
      slug: body?.slug || "",
    };

    console.log("[PUBLISH_STUB]", JSON.stringify(payload));
    return NextResponse.json({ ok: true, mode: payload.mode, platform, echo: payload });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "fail" }, { status: 400 });
  }
}