import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
export async function GET(_req: NextRequest, { params }: { params: { id:string; season:string } }) {
  try {
    const data = await tmdb.tv.season(Number(params.id), Number(params.season));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error:"Failed" }, { status:500 });
  }
}
