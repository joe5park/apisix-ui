import { NextResponse } from "next/server";
import { apisixGet, apisixSend, type ApisixListResp, type ApisixRoute } from "@/lib/apisix";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const search = searchParams.get("search") || "";
    
    // APISIX doesn't have built-in pagination, so we'll fetch all and paginate client-side
    // In production, you might want to implement server-side pagination
    const data = await apisixGet<ApisixListResp<ApisixRoute>>("/routes");
    
    let filteredList = data.list;
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredList = data.list.filter(item => {
        const route = item.value;
        const name = route.name?.toLowerCase() || "";
        const uri = route.uri?.toLowerCase() || "";
        const uris = route.uris?.join(" ").toLowerCase() || "";
        return name.includes(searchLower) || uri.includes(searchLower) || uris.includes(searchLower);
      });
    }
    
    // Apply pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedList = filteredList.slice(startIndex, endIndex);
    
    return NextResponse.json({
      total: filteredList.length,
      list: paginatedList,
      page,
      pageSize,
      totalPages: Math.ceil(filteredList.length / pageSize)
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as Partial<ApisixRoute> & { id?: string };
    const id = payload.id ?? crypto.randomUUID();
    // APISIX expects PUT /routes/{id} for create/update
    const result = await apisixSend<unknown>("PUT", `/routes/${id}`, payload);
    return NextResponse.json({ id, result }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}