import { NextRequest, NextResponse } from "next/server";
import { tmdb } from "@/lib/tmdb";
export async function GET(_: NextRequest, { params: rawParams }: { params: Promise<{ id: string; season: string }> }) {
  const params = await rawParams;
  try { const d = await tmdb.tv.season(Number(params.id), Number(params.season)); return NextResponse.json(d); }
  catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
