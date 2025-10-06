import { NextResponse } from "next/server";
import { apisixGet } from "@/lib/apisix";

export async function GET() {
  try {
    // APISIX stores proto objs under /protos
    const data = await apisixGet<{
      total: number;
      list: Array<{ key: string; value: { id?: string; name?: string } }>;
    }>("/protos");
    return NextResponse.json(data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}


