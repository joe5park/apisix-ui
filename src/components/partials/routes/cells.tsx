// Add these memoized cell components before createColumns

import { Autocomplete } from "@/components/ui/autocomplete";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProtoMethods } from "@/hooks/use-proto-methods";
import { RouteValue } from "@/hooks/use-routes";
import { memo, useMemo } from "react";

type TableRecord = RouteValue & {
   __target?: string, 
   __state?: "new" | "dirty"
};

export const ProtoTargetAutocomplete = memo(function ProtoTargetAutocomplete({
  value,
  currentRoute,
  onValueChange
}: {
  value: string;
  currentRoute: RouteValue | undefined;
  onValueChange: (value: string) => void;
}) {
  const selectedProtoId = ((currentRoute?.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
    | { proto_id?: string }
    | undefined)?.proto_id;

  const { data: protoMethods } = useProtoMethods(selectedProtoId);
  const suggestions = useMemo(() =>
    protoMethods?.map(m => m.fullName) ?? [],
    [protoMethods]
  );

  return (
    <Autocomplete
      variant="table"
      value={value}
      onValueChange={onValueChange}
      options={suggestions}
      placeholder="package.Service/Method"
    />
  );
});

export const NameCell = memo(({ 
  id, 
  value, 
  onChange 
}: { 
  id: string; 
  value: string; 
  onChange: (id: string, field: string, value: any) => void;
}) => {
  return (
    <Input
      variant="table"
      value={value ?? ""}
      placeholder="name"
      onChange={(e) => onChange(id, "name", e.target.value)}
    />
  );
});

export const UriCell = memo(({ 
  id, 
  value, 
  onChange 
}: { 
  id: string; 
  value: string; 
  onChange: (id: string, field: string, value: any) => void;
}) => {
  return (
    <Input
      variant="table"
      value={value ?? ""}
      placeholder="/path or leave blank if using uris[]"
      onChange={(e) => onChange(id, "uri", e.target.value)}
    />
  );
});

export const MethodsCell = memo(({ 
  id, 
  value, 
  onChange 
}: { 
  id: string; 
  value: string[]; 
  onChange: (id: string, field: string, value: any) => void;
}) => {
  return (
    <Input
      variant="table"
      value={(value ?? []).join(",")}
      placeholder="GET,POST"
      onChange={(e) =>
        onChange(
          id,
          "methods",
          e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
        )
      }
    />
  );
});

export const ProtoCell = memo(({ 
  id, 
  value, 
  selectedProtoId,
  protosData,
  onChange 
}: { 
  id: string; 
  value: RouteValue;
  selectedProtoId: string;
  protosData: any;
  onChange: (id: string, field: string, value: any) => void;
}) => {
  return (
    <Select
      value={selectedProtoId}
      onValueChange={(val) => {
        const current = ((value.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
          | Record<string, unknown>
          | undefined) ?? {};
        onChange(id, "plugins", {
          ...(value.plugins ?? {}),
          ["grpc-transcode"]: { ...current, proto_id: val || undefined },
        });
      }}
    >
      <SelectTrigger variant="table" className="w-full">
        <SelectValue placeholder="Select proto" />
      </SelectTrigger>
      <SelectContent>
        {(protosData?.list ?? []).map((p: any) => (
          <SelectItem key={p.key} value={p.value.id ?? p.key}>
            {p.value.desc ?? p.value.id ?? p.key}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});

export const ServiceCell = memo(({ 
  id, 
  serviceId,
  servicesData,
  onChange 
}: { 
  id: string; 
  serviceId: string;
  servicesData: any;
  onChange: (id: string, field: string, value: any) => void;
}) => {
  return (
    <Select
      value={serviceId ?? ""}
      onValueChange={(value) => onChange(id, "service_id", value || undefined)}
    >
      <SelectTrigger variant="table" className="w-full">
        <SelectValue placeholder="Select service" />
      </SelectTrigger>
      <SelectContent>
        {(servicesData?.list ?? []).map((s: any) => (
          <SelectItem key={s.key} value={s.value.id ?? s.key}>
            {s.value.name ?? s.value.id ?? s.key}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});

export const TargetCell = memo(({ 
  id, 
  value,
  onChange 
}: { 
  id: string; 
  value: TableRecord;
  onChange: (id: string, field: string, value: any) => void;
}) => {
  function formatTarget(val: TableRecord): string {
    const grpc = (val.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
      | { service?: string; method?: string }
      | undefined;
    const service = grpc?.service ?? "";
    const method = grpc?.method ?? "";
    if (!service && !method) return "";
    if (!service) return method;
    if (!method) return service;
    return `${service}/${method}`;
  }
  
  return (
    <ProtoTargetAutocomplete
      currentRoute={value}
      value={(value.__target as string | undefined) ?? formatTarget(value)}
      onValueChange={(val) => onChange(id, "__target", val)}
    />
  );
});