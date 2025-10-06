export type ApisixListResp<T> = {
    total: number;
    list: Array<{ key: string; value: T }>;
  };
  
  export type ApisixRoute = {
    id?: string;
    name?: string;
    uri?: string;
    uris?: string[];
    host?: string;
    hosts?: string[];
    methods?: string[];
    plugins?: Record<string, unknown>;
    upstream_id?: string;
    service_id?: string;
    status?: number;
    // ...add fields you need incrementally
  };
  
  function requiredEnv(name: string): string {
    const v = process.env[name];
    if (!v) throw new Error(`Missing env: ${name}`);
    return v;
  }
  
  const BASE = () => requiredEnv("APISIX_ADMIN_BASE_URL");
  const KEY = () => requiredEnv("APISIX_ADMIN_API_KEY");
  
  export async function apisixGet<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE()}${path}`, {
      headers: { "X-API-KEY": KEY(), "Content-Type": "application/json" },
      cache: "no-store",
      ...init,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`APISIX ${res.status}: ${text}`);
    }
    return res.json() as Promise<T>;
  }

  export async function apisixSend<T>(
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
    init?: RequestInit,
  ): Promise<T> {
    const res = await fetch(`${BASE()}${path}`, {
      method,
      headers: { "X-API-KEY": KEY(), "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      ...init,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`APISIX ${res.status}: ${text}`);
    }
    if (res.status === 204) return undefined as unknown as T;
    return res.json() as Promise<T>;
  }