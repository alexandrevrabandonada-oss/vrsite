import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const { name, contact } = await req.json();
    if (!name || !contact) {
      return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
    }
    const payload = {
      name: String(name).slice(0, 120),
      contact: String(contact).slice(0, 160),
      ts: new Date().toISOString(),
    };

    const dir = path.join(process.cwd(), "public", "data");
    const file = path.join(dir, "contacts.json");

    await fs.mkdir(dir, { recursive: true });
    let arr: any[] = [];
    try {
      const prev = await fs.readFile(file, "utf8");
      arr = JSON.parse(prev || "[]");
      if (!Array.isArray(arr)) arr = [];
    } catch { arr = []; }

    arr.push(payload);
    await fs.writeFile(file, JSON.stringify(arr, null, 2), "utf8");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }
}