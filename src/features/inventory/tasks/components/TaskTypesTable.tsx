import { createColumnHelper } from "@tanstack/react-table"
import { Check, GitBranch, Link2, X } from "lucide-react"

import { DataTable, DataTableColumnHeader } from "@/components/data-table/data-table"
import type { DataTableFeatures } from "@/components/data-table/data-table-features"
import { Badge } from "@/components/ui/badge"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"
import { TASK_TYPES_PAGE_SIZE_OPTIONS } from "../hooks/useTaskTypesPage"

const columnHelper = createColumnHelper<DataTableFeatures, TaskTypeTableResponse>()
const moneyFormatter = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" })
const numberFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 })

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tarea" className="px-0" />,
    size: 280, minSize: 220, enableSorting: false, enableGlobalFilter: true,
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  }),
  columnHelper.accessor((task) => task.provider?.name ?? "", {
    id: "provider", header: ({ column }) => <DataTableColumnHeader column={column} title="Proveedor" className="px-0" />,
    size: 150, minSize: 120, enableSorting: false,
    cell: ({ row }) => row.original.provider ? <Badge variant="secondary">{row.original.provider.name}</Badge> : "—",
  }),
  columnHelper.accessor("employeePoints", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Puntos empleado" className="px-0" />,
    size: 140, minSize: 120, enableSorting: false,
    cell: ({ row }) => `${numberFormatter.format(row.original.employeePoints)} pt`,
  }),
  columnHelper.accessor("employeePrice", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Precio empleado" className="px-0" />,
    size: 145, minSize: 125, enableSorting: false,
    cell: ({ row }) => moneyFormatter.format(row.original.employeePrice),
  }),
  columnHelper.accessor("companyPoints", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Puntos empresa" className="px-0" />,
    size: 135, minSize: 120, enableSorting: false,
    cell: ({ row }) => `${numberFormatter.format(row.original.companyPoints)} pt`,
  }),
  columnHelper.accessor("companyPrice", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Precio empresa" className="px-0" />,
    size: 140, minSize: 120, enableSorting: false,
    cell: ({ row }) => moneyFormatter.format(row.original.companyPrice),
  }),
  columnHelper.accessor("relationshipType", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Relación" className="px-0" />,
    size: 145, minSize: 125, enableSorting: false,
    cell: ({ row }) => <Badge variant="outline" className="gap-1.5">{row.original.relationshipType === "PARENT" ? <GitBranch /> : <Link2 />}{row.original.relationshipType === "PARENT" ? "Principal" : "Complementaria"}</Badge>,
  }),
  columnHelper.accessor("complementaryCount", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Complementarias" className="px-0" />,
    size: 145, minSize: 125, enableSorting: false,
    cell: ({ row }) => row.original.complementaryCount,
  }),
  columnHelper.accessor("active", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" className="px-0" />,
    size: 110, minSize: 95, enableSorting: false,
    cell: ({ row }) => <Badge variant="outline" className={row.original.active ? "text-emerald-700" : "text-muted-foreground"}>{row.original.active ? <Check /> : <X />}{row.original.active ? "Activa" : "Inactiva"}</Badge>,
  }),
])

type TaskTypesTableProps = {
  rows: TaskTypeTableResponse[]
  isLoading: boolean
  isError: boolean
  page: number
  pageSize: number
  totalPages: number
  totalElements: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  onRowClick?: (row: TaskTypeTableResponse) => void
  selectedRowId?: number
}

export function TaskTypesTable({ rows, isLoading, isError, page, pageSize, totalPages, totalElements, onPageChange, onPageSizeChange, onRowClick, selectedRowId }: TaskTypesTableProps) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      getRowId={(row) => String(row.id)}
      isLoading={isLoading}
      pageSize={pageSize}
      pageSizeOptions={TASK_TYPES_PAGE_SIZE_OPTIONS}
      onRowClick={onRowClick}
      selectedRowId={selectedRowId == null ? undefined : String(selectedRowId)}
      ariaLabel="Listado de tareas"
      emptyMessage={isError ? "No se pudieron cargar las tareas." : "No hay tareas que coincidan con los filtros."}
      serverPagination={{
        page: page + 1, pageSize, totalPages, totalElements,
        onPageChange: (nextPage) => onPageChange(nextPage - 1),
        pageSizeOptions: TASK_TYPES_PAGE_SIZE_OPTIONS,
        onPageSizeChange,
      }}
    />
  )
}
