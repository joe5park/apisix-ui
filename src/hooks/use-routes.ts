import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";

export type RouteValue = {
  id?: string;
  name?: string;
  uri?: string;
  uris?: string[];
  methods?: string[];
  service_id?: string;
  upstream_id?: string;
  status?: number;
  plugins?: Record<string, unknown>;
};

export type RouteItem = { key: string; value: RouteValue };

type RoutesResponse = {
  total: number;
  list: RouteItem[];
  page: number;
  pageSize: number;
  totalPages: number;
};

export function useRoutes(search: string, page: number, pageSize: number) {
  return useQuery({
    queryKey: ["routes", search, page, pageSize],
    queryFn: async (): Promise<RoutesResponse> => {
      const params = new URLSearchParams({
        search,
        page: page.toString(),
        pageSize: pageSize.toString(),
      });
      const res = await fetch(`/api/routes?${params}`, { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000, // 30 seconds
  });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: RouteValue) => {
      const res = await fetch("/api/routes", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all routes queries to refetch
      queryClient.invalidateQueries({ queryKey: ["routes"] });
    },
  });
}

export function useUpdateRoute() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: RouteValue }) => {
      const res = await fetch(`/api/routes/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all routes queries to refetch
      queryClient.invalidateQueries({ queryKey: ["routes"] });
    },
  });
}
