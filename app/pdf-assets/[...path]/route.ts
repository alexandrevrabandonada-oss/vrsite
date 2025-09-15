import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function GET(
  req: Request,
  ctx: { params: { path: string[] } }
) {
  try {
    const parts = (ctx.params?.path ?? []).join("/");
    // Bloqueio básico contra path traversal
    const safe = parts.replace(/\.\./g, "").replace(/^\/+/, "");
    const full = path.join(process.cwd(), "public", "artigos", safe);

    const data = await fs.readFile(full);
    return new Response(data, {
      headers: {
        "Content-Type": "application/pdf",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}