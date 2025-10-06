import { useQuery } from "@tanstack/react-query";

type ProtoMethod = {
  package: string;
  service: string;
  method: string;
  fullName: string; // service/method
};

type ProtoDefinition = {
  id?: string;
  name?: string;
  desc?: string;
  content?: string;
};

export function useProtoMethods(protoId: string | undefined) {
  return useQuery({
    queryKey: ["proto-methods", protoId],
    queryFn: async (): Promise<ProtoMethod[]> => {
      if (!protoId) return [];
      
      const res = await fetch(`/api/protos/${protoId}`);
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const proto = data.value as ProtoDefinition;

      if (!proto?.content) return [];
      
      // Simple protobuf parsing to extract service definitions
      // This is a basic implementation - in production you might want a proper protobuf parser
      const methods: ProtoMethod[] = [];
      const content = proto.content;

      // Look for package name
      const packageMatch = content.match(/package\s+([\w.]+);/);
      const packageName = packageMatch ? packageMatch[1] : "";
      
      // Look for service definitions
      const serviceRegex = /service\s+(\w+)\s*\{/g;
      let serviceMatch;

      while ((serviceMatch = serviceRegex.exec(content)) !== null) {
        const serviceName = serviceMatch[1];
        
        let startIndex = serviceRegex.lastIndex;
        let braceCount = 1;
        let endIndex = startIndex;

        // Count braces to find the matching closing brace
        for (let i = startIndex; i < content.length && braceCount > 0; i++) {
          if (content[i] === '{') {
            braceCount++;
          } else if (content[i] === '}') {
            braceCount--;
          }
          endIndex = i;
        }
    
        // Extract the service body (excluding the closing brace)
        const serviceBody = content.substring(startIndex, endIndex).trim();
    
        // Update the regex lastIndex to continue searching after this service block
        serviceRegex.lastIndex = endIndex + 1;

        // Look for rpc methods within the service
        const methodRegex = /rpc\s+(\w+)\s*\([^)]+\)\s*returns\s*\([^)]+\)/g;
        let methodMatch;

        if (serviceName === "Multifinance") {
          console.log("Parsing service:", serviceName, "in proto:", proto.name);
          console.log("Service body:", serviceBody);
        }

        while ((methodMatch = methodRegex.exec(serviceBody)) !== null) {
          if (serviceName === "Multifinance") console.log("Found method:", methodMatch[1], "in service:", serviceName);

          const methodName = methodMatch[1];
          methods.push({
            package: packageName,
            service: serviceName,
            method: methodName,
            fullName: `${packageName}.${serviceName}/${methodName}`,
          });
        }
      }

      return methods;
    },
    enabled: !!protoId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
