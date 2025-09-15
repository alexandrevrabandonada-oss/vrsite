import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export async function GET() {
  const filePath = path.join(process.cwd(), "public", "data", "articles.json");
  const json = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : '{"items":[]}';
  return new NextResponse(json, { headers: { "content-type": "application/json" } });
}
