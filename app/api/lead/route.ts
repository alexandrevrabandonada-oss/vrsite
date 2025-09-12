import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

type Lead = {
  name: string;
  contact: string; // email ou whatsapp
  consent: boolean;
  ts: string;
  ua?: string;
};

const RATE_MS = 15_000; // 15s por IP (simples)
const bucket = new Map<string, number>();

function bad(msg: string, code = 400) {
  return NextResponse.json({ ok: false, error: msg }, { status: code });
}

export async function POST(req: Request) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
    const now = Date.now();
    const last = bucket.get(ip) ?? 0;
    if (now - last < RATE_MS) return bad("espere alguns segundos", 429);
    bucket.set(ip, now);

    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? "").trim().slice(0, 120);
    const contact = String(body?.contact ?? "").trim().slice(0, 140);
    const consent = Boolean(body?.consent);

    if (!name) return bad("nome obrigatório");
    if (!contact) return bad("contato obrigatório");
    if (!consent) return bad("é preciso concordar com o contato");

    const lead: Lead = {
      name,
      contact,
      consent,
      ts: new Date().toISOString(),
      ua: (req.headers.get("user-agent") ?? "").slice(0, 200)
    };

    // salva local (dev / self-host). Em Vercel FS é read-only em runtime.
    const dataDir = path.join(process.cwd(), "data");
    const jsonFile = path.join(dataDir, "leads.json");
    try { await fs.mkdir(dataDir, { recursive: true }); } catch {}
    let arr: Lead[] = [];
    try {
      const txt = await fs.readFile(jsonFile, "utf8");
      arr = JSON.parse(txt);
      if (!Array.isArray(arr)) arr = [];
    } catch {}
    arr.push(lead);
    await fs.writeFile(jsonFile, JSON.stringify(arr, null, 2), "utf8");

    // opcional: reenviar para webhook (ex.: Make/Zapier/Apps Script -> planilha)
    const hook = process.env.GOOGLE_SHEET_WEBHOOK?.trim();
    if (hook) {
      try {
        await fetch(hook, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(lead)
        });
      } catch {}
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return bad("erro inesperado", 500);
  }
}