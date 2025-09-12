import { NextRequest, NextResponse } from "next/server";
import { updateTitleSafe } from "@/src/lib/articles";

export const runtime = "nodejs";

export async function POST(req: NextRequest){
  try{
    const body = await req.json();
    const slug: string = (body?.slug || "").toString();
    const newTitle: string = (body?.newTitle || "").toString();
    if(!slug){ return NextResponse.json({error:"slug obrigatório"}, {status:400}); }
    if(!newTitle?.trim()){ return NextResponse.json({error:"newTitle obrigatório"}, {status:400}); }
    const ok = updateTitleSafe(slug, newTitle);
    if(!ok) return NextResponse.json({error:"artigo não encontrado"}, {status:404});
    return NextResponse.json({ok:true});
  }catch(err:any){
    return NextResponse.json({error: err?.message || "falha"}, {status:500});
  }
}
