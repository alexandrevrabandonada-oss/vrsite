import { NextResponse } from "next/server";
import { makeRemix } from "@/src/lib/remix";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const data = makeRemix({
      title: body?.title || "",
      summary: body?.summary || "",
      region: body?.region || "Volta Redonda",
      url: body?.url || "",
    });
    return NextResponse.json({ ok: true, data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "fail" }, { status: 400 });
  }
}
