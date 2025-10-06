import { useQuery } from "@tanstack/react-query";

type ServiceItem = { key: string; value: { id?: string; name?: string } };

type ServicesResponse = {
  total: number;
  list: ServiceItem[];
};

export function useServices() {
  return useQuery({
    queryKey: ["services"],
    queryFn: async (): Promise<ServicesResponse> => {
      const res = await fetch("/api/services");
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    staleTime: 60_000, // 1 minute
  });
}
