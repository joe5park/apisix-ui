import { NextResponse } from "next/server";
import { apisixGet } from "@/lib/apisix";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const r = await apisixGet<{ 
      node: { 
        value: { 
          id?: string; 
          name?: string; 
          desc?: string;
          content?: string; // protobuf definition content
        } 
      } 
    }>(`/protos/${id}`);
    return NextResponse.json(r);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
