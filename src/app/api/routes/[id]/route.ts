import { NextResponse } from "next/server";
import { apisixSend, apisixGet, type ApisixRoute } from "@/lib/apisix";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const r = await apisixGet<{ node: { value: ApisixRoute } }>(`/routes/${params.id}`);
    return NextResponse.json(r);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const payload = (await req.json()) as Partial<ApisixRoute>;
    const r = await apisixSend<unknown>("PUT", `/routes/${params.id}`, payload);
    return NextResponse.json(r);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const r = await apisixSend<unknown>("DELETE", `/routes/${params.id}`);
    return NextResponse.json(r);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}


