import { NextResponse } from "next/server";
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    console.log("[TRACK]", JSON.stringify(body));
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "fail" }, { status: 400 });
  }
}