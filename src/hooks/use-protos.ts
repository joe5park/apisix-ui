import { useQuery } from "@tanstack/react-query";

type ProtoItem = { key: string; value: { id?: string; name?: string, desc?: string } };

type ProtosResponse = {
  total: number;
  list: ProtoItem[];
};

export function useProtos() {
  return useQuery({
    queryKey: ["protos"],
    queryFn: async (): Promise<ProtosResponse> => {
      const res = await fetch("/api/protos");
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    staleTime: 60_000, // 1 minute
  });
}
