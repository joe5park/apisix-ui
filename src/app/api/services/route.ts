import { NextResponse } from "next/server";
import { apisixGet } from "@/lib/apisix";

export async function GET() {
  try {
    const data = await apisixGet<{ total: number; list: Array<{ key: string; value: { id?: string; name?: string } }> }>(
      "/services",
    );
    return NextResponse.json(data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}


