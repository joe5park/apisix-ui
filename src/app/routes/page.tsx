"use client";
import { memo, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRoutes, useCreateRoute, useUpdateRoute } from "@/hooks/use-routes";
import { useServices } from "@/hooks/use-services";
import { useProtos } from "@/hooks/use-protos";
import { CopyIcon, SaveIcon } from "lucide-react";
import { RouteValue } from "@/hooks/use-routes";
import { cn } from "@/lib/utils";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  ColumnDef,
  ColumnResizeMode,
} from '@tanstack/react-table';
import { MethodsCell, NameCell, ProtoCell, ProtoTargetAutocomplete, ServiceCell, TargetCell, UriCell } from "@/components/partials/routes/cells";

type TableRecord = RouteValue & {
  __target?: string,
  __state?: "new" | "dirty"
};

type TableRecordItem = { key: string; value: TableRecord };

// Component for Target field with protobuf autocomplete

const RouteRow = ({ data, onDuplicate }:
  { data: TableRecord, onDuplicate: (data: TableRecord) => void }
) => {
  const [v, setV] = useState<TableRecord>(data)

  const setVField = (field: string, value: any) => {
    setV(oldV => ({ ...oldV, [field]: value }))
  }

  const protosQuery = useProtos();
  const servicesQuery = useServices();

  function formatTarget(value: RouteValue): string {
    const grpc = (value.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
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
    <TableRow className={cn(
      v.__state === "new" ? "bg-green-50" : "",
      v.__state === "dirty" ? "bg-yellow-50" : ""
    )}>
      <TableCell className="px-1">
        <div className="flex gap-1 justify-center">
          <Button size="sm" onClick={() => null}>
            <SaveIcon />
          </Button>
          <Button size="sm" onClick={() => onDuplicate(data)} variant="outline" title="Duplicate">
            <CopyIcon />
          </Button>
        </div>
      </TableCell>
      <TableCell className="px-1">
        <Input
          variant="table"
          value={v.name ?? ""}
          placeholder="name"
          onChange={(e) => setVField("name", e.target.value)}
        />
      </TableCell>
      <TableCell className="px-1">
        <Input
          variant="table"
          value={v.uri ?? ""}
          placeholder="/path or leave blank if using uris[]"
          onChange={(e) => setVField("uri", e.target.value)}
        />
      </TableCell>
      <TableCell className="px-1 w-24">
        <Input
          variant="table"
          value={(v.methods ?? []).join(",")}
          placeholder="GET,POST"
          onChange={(e) =>
            setVField("methods", e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            )
          }
        />
      </TableCell>
      <TableCell className="px-1">
        <Select
          value={
            ((v.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
              | { proto_id?: string }
              | undefined)?.proto_id ?? ""
          }
          onValueChange={(value) => {
            const current = ((v.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
              | Record<string, unknown>
              | undefined) ?? {};
            setVField("plugins", {
              ...(v.plugins ?? {}),
              ["grpc-transcode"]: { ...current, proto_id: value || undefined },
            });
          }}
        >
          <SelectTrigger variant="table" className="w-full">
            <SelectValue placeholder="Select proto" />
          </SelectTrigger>
          <SelectContent>
            {(protosQuery.data?.list ?? []).map((p) => (
              <SelectItem key={p.key} value={p.value.id ?? p.key}>
                {p.value.desc ?? p.value.id ?? p.key}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="px-1">
        <Select
          value={v.service_id ?? ""}
          onValueChange={(value) => setVField("service_id", value || undefined)}
        >
          <SelectTrigger variant="table" className="w-full">
            <SelectValue placeholder="Select service" />
          </SelectTrigger>
          <SelectContent>
            {(servicesQuery.data?.list ?? []).map((s) => (
              <SelectItem key={s.key} value={s.value.id ?? s.key}>
                {s.value.name ?? s.value.id ?? s.key}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell className="px-1">
        <ProtoTargetAutocomplete
          currentRoute={v}
          value={(v.__target as string | undefined) ?? formatTarget(v)}
          onValueChange={(value) => {
            setVField("__target", value);
          }}
        />
      </TableCell>
    </TableRow>
  );
}

const SearchInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [search, setSearch] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      onChange(search);
    }, 400);
    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  return (
    <Input
      placeholder="Search by name or URI..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="w-md"
    />
  );
}

function createColumns(
  protosData: any,
  servicesData: any,
  onSave: (id: string) => void,
  onDuplicate: (data: TableRecord) => void,
  onFieldChange: (rowId: string, field: string, value: any) => void
): ColumnDef<TableRecordItem>[] {
  return [
    {
      id: 'actions',
      header: 'Actions',
      size: 1,
      minSize: 1,
      maxSize: 200,
      enableResizing: false,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        return (
          <div className="flex gap-1 justify-center">
            <Button size="sm" onClick={() => onSave(id)}>
              <SaveIcon />
            </Button>
            <Button
              size="sm"
              onClick={() => onDuplicate(row.original.value)}
              variant="outline"
              title="Duplicate"
            >
              <CopyIcon />
            </Button>
          </div>
        );
      },
    },
    {
      id: 'name',
      accessorFn: (row) => row.value.name,
      header: 'Name',
      size: 400,
      minSize: 100,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        return (
          <Input
            variant="table"
            value={row.original.value.name ?? ""}
            placeholder="name"
            onChange={(e) => onFieldChange(id, "name", e.target.value)}
          />
        );
      },
    },
    {
      id: 'uri',
      accessorFn: (row) => row.value.uri,
      header: 'URI',
      size: 500,
      minSize: 100,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        return (
          <UriCell
            id={id}
            value={row.original.value.uri ?? ""}
            onChange={onFieldChange}
          />
        );
      },
    },
    {
      id: 'proto',
      accessorFn: (row) => {
        const plugin = (row.value.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
          | { proto_id?: string }
          | undefined;
        return plugin?.proto_id;
      },
      header: 'Protobuf',
      size: 180,
      minSize: 150,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        const v = row.original.value;
        const selectedProtoId = ((v.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as
          | { proto_id?: string }
          | undefined)?.proto_id ?? "";

        return (
          <ProtoCell
            id={id}
            value={v}
            selectedProtoId={selectedProtoId}
            protosData={protosData}
            onChange={onFieldChange}
          />
        );
      },
    },
    {
      id: 'target',
      accessorFn: (row) => row.value.__target,
      header: 'Target',
      size: 500,
      minSize: 100,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        const v = row.original.value;

        return (
          <TargetCell
            id={id}
            value={v}
            onChange={onFieldChange}
          />
        );
      },
    },
    {
      id: 'methods',
      accessorFn: (row) => row.value.methods,
      header: 'Methods',
      size: 100,
      minSize: 80,
      maxSize: 150,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        return (
          <MethodsCell
            id={id}
            value={row.original.value.methods ?? []}
            onChange={onFieldChange}
          />
        );
      },
    },
    {
      id: 'service',
      accessorFn: (row) => row.value.service_id,
      header: 'Service',
      size: 180,
      minSize: 150,
      cell: ({ row }) => {
        const id = row.original.value.id ?? row.original.key;
        const v = row.original.value;

        return (
          <ServiceCell
            id={id}
            serviceId={v.service_id ?? ""}
            servicesData={servicesData}
            onChange={onFieldChange}
          />
        );
      },
    },
  ];
}

export default function RoutesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [rows, setRows] = useState<TableRecordItem[]>([]);
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange');

  const { data, isLoading, error } = useRoutes(search, page, pageSize);
  const protosQuery = useProtos();
  const servicesQuery = useServices();

  const createRouteMutation = useCreateRoute();
  const updateRouteMutation = useUpdateRoute();

  useEffect(() => {
    if (data?.list) {
      setRows(data.list);
    }
  }, [data]);

  // Field change handler
  const handleFieldChange = (rowId: string, field: string, value: any) => {
    setRows((prevRows) =>
      prevRows.map((r) => {
        const id = r.value.id ?? r.key;
        if (id === rowId) {
          return {
            ...r,
            value: {
              ...r.value,
              [field]: value,
              __state: r.value.__state === "new" ? "new" : "dirty",
            },
          };
        }
        return r;
      })
    );
  };

  // Replace the existing saveRow function with this:
  async function saveRow(id: string) {
    const row = rows.find((r) => (r.value.id ?? r.key) === id);
    if (!row) return;

    const original = row.value;
    const draftTarget = original.__target;

    // Merge grpc-transcode target string into plugins
    let mergedPlugins: Record<string, unknown> | undefined = original.plugins as Record<string, unknown> | undefined;
    if (draftTarget !== undefined) {
      const current = (original.plugins as Record<string, unknown> | undefined)?.["grpc-transcode"] as Record<string, unknown> | undefined;
      const { service, method } = parseTarget(draftTarget);
      mergedPlugins = {
        ...(original.plugins as Record<string, unknown> | undefined),
        ["grpc-transcode"]: {
          ...(current ?? {}),
          ...(service ? { service } : {}),
          ...(method ? { method } : {}),
        },
      };
    }

    const { __target, __state, ...restData } = original;
    const payload: RouteValue = {
      ...restData,
      ...(mergedPlugins ? { plugins: mergedPlugins } : {}),
    };

    // Determine if it's a create or update based on __state
    if (original.__state === "new") {
      // For new routes, generate an ID if not present
      const routeId = original.id || crypto.randomUUID();
      createRouteMutation.mutate(
        { ...payload, id: routeId },
        {
          onSuccess: () => {
            // Update the row to remove __state and set the id
            setRows((prevRows) =>
              prevRows.map((r) => {
                const rowId = r.value.id ?? r.key;
                if (rowId === id) {
                  const { __state, ...rest } = r.value;
                  return { ...r, key: routeId, value: { ...rest, id: routeId } };
                }
                return r;
              })
            );
          },
        }
      );
    } else {
      // Update existing route
      updateRouteMutation.mutate(
        { id: original.id!, payload },
        {
          onSuccess: () => {
            // Remove __state after successful save
            setRows((prevRows) =>
              prevRows.map((r) => {
                const rowId = r.value.id ?? r.key;
                if (rowId === id) {
                  const { __state, ...rest } = r.value;
                  return { ...r, value: rest };
                }
                return r;
              })
            );
          },
        }
      );
    }
  }

  function createRow() {
    setRows([
      { key: crypto.randomUUID(), value: { name: "", uri: "", methods: ["GET"], status: 1, __state: "new" } },
      ...rows
    ]);
  }

  function handleDuplicate(data: TableRecord) {
    const dataIndex = rows.findIndex(r => (r.value.id ?? r.key) === (data.id ?? ""));
    if (dataIndex === -1) {
      setRows([
        {
          key: crypto.randomUUID(),
          value: {
            ...data,
            id: undefined,
            name: data.name ? `Copy of ${data.name}` : "",
            __state: "new"
          }
        },
        ...rows
      ]);
      return;
    }
    const newRows = [...rows];
    newRows.splice(dataIndex + 1, 0, {
      key: crypto.randomUUID(),
      value: {
        ...data,
        id: undefined,
        name: data.name ? `Copy of ${data.name}` : "",
        __state: "new"
      }
    });
    setRows(newRows);
  }

  function parseTarget(input: string): { service?: string; method?: string } {
    const trimmed = input.trim();
    if (!trimmed) return {};
    const parts = trimmed.split("/");
    if (parts.length === 1) {
      if (parts[0].includes(".")) return { service: parts[0] };
      return { method: parts[0] };
    }
    const service = parts.slice(0, -1).join("/");
    const method = parts[parts.length - 1];
    return { service, method };
  }

  // Create columns with callbacks
  const columns = useMemo(
    () =>
      createColumns(
        protosQuery.data,
        servicesQuery.data,
        saveRow,
        handleDuplicate,
        handleFieldChange
      ),
    [protosQuery.data, servicesQuery.data]
  );

  // Initialize TanStack Table
  const table = useReactTable({
    data: rows,
    columns,
    columnResizeMode,
    getCoreRowModel: getCoreRowModel(),
    enableColumnResizing: true,
  });

  return (
    <div className="flex flex-col" style={{ maxHeight: "100vh", overflow: "hidden" }}>
      <div className="flex-shrink-0 p-4 space-y-2 border-b bg-white">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Routes</h1>
          <Button onClick={createRow}>Add Route</Button>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <SearchInput value={search} onChange={(value) => {
              setSearch(value);
              setPage(1);
            }} />
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(parseInt(value));
                setPage(1);
              }}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-neutral-500">
              {data ? `${data.total} total` : ""}
            </span>
          </div>

          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isLoading && <div className="text-sm text-neutral-500">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error instanceof Error ? error.message : "Unknown error"}</div>}
      {!data ? null : (
        <div className="overflow-x-auto">
          <table
            className="border-collapse"
            style={{
              width: table.getCenterTotalSize(),
            }}
          >
            <thead style={{
              position: 'sticky',
              top: 0,
              backgroundColor: 'white',
              zIndex: 10,
              boxShadow: 'inset 0 1px 0 0 rgb(229 231 235), inset 0 -1px 0 0 rgb(229 231 235)'
            }}>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      style={{
                        width: header.getSize(),
                        position: 'relative',
                      }}
                      className="px-1"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      {header.column.getCanResize() && (
                        <div
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          className={`resizer ${header.column.getIsResizing() ? 'isResizing' : ''
                            }`}
                        />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => {
                const rowData = row.original.value;
                return (
                  <TableRow
                    key={row.id}
                    className={cn(
                      rowData.__state === "new" ? "bg-green-50" : "",
                      rowData.__state === "dirty" ? "bg-yellow-50" : ""
                    )}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className="px-1"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}