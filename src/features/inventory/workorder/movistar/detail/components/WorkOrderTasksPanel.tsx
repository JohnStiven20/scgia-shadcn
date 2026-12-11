import { createColumnHelper } from "@tanstack/react-table"
import { ListChecks, Pencil, Plus } from "lucide-react"

import { DataTable, DataTableColumnHeader } from "@/components/data-table/data-table"
import type { DataTableFeatures } from "@/components/data-table/data-table-features"
import { Button } from "@/components/ui/button"
import type { MovistarWorkOrderTaskSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderTaskSummaryResponse"

const columnHelper = createColumnHelper<DataTableFeatures, MovistarWorkOrderTaskSummaryResponse>()

function createColumns(onEditMain?: () => void) {
  return columnHelper.columns([
  columnHelper.display({ id: "index", header: "#", size: 55, minSize: 45, cell: ({ row }) => row.index + 1 }),
  columnHelper.accessor("taskName", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tarea" className="px-0" />,
    size: 300,
    minSize: 200,
    cell: ({ row }) => <span className="font-semibold">{row.original.taskName}</span>,
  }),
  columnHelper.display({
    id: "type",
    header: "Tipo",
    size: 180,
    minSize: 130,
    cell: ({ row }) => row.original.parentDetailId === null ? "Principal" : "Complementaria",
  }),
  columnHelper.accessor("points", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Puntos" className="px-0" />,
    size: 130,
    minSize: 100,
    cell: ({ row }) => `${row.original.points} pt`,
  }),
  columnHelper.display({
    id: "actions",
    header: "Acciones",
    size: 130,
    minSize: 110,
    cell: ({ row }) => (
      <Button type="button" variant="ghost" size="icon-xs" disabled={row.original.parentDetailId !== null || !onEditMain} aria-label={`Editar ${row.original.taskName}`} onClick={() => row.original.parentDetailId === null && onEditMain?.()}><Pencil className="size-3.5" /></Button>
    ),
  }),
  ])
}

type WorkOrderTasksPanelProps = {
  tasks: MovistarWorkOrderTaskSummaryResponse[]
  hasComplement: boolean
  onEditMain?: () => void
  onAddComplement?: () => void
  isBusy?: boolean
}

export function WorkOrderTasksPanel({ tasks, hasComplement, onEditMain, onAddComplement, isBusy = false }: WorkOrderTasksPanelProps) {
  const columns = createColumns(onEditMain)
  return (
    <DataTable
      columns={columns}
      data={tasks}
      getRowId={(row) => String(row.detailId)}
      pageSize={10}
      pageSizeOptions={[10, 20, 50]}
      ariaLabel="Tareas de la orden de trabajo"
      emptyMessage="No hay tareas asociadas a esta orden."
      renderToolbar={() => (
        <div className="flex items-center gap-2">
          <ListChecks className="size-5 text-primary" aria-hidden="true" />
          <span className="font-semibold">Tareas de la orden ({tasks.length})</span>
          <Button type="button" size="sm" className="ml-auto" disabled={hasComplement || !tasks.some((task) => task.parentDetailId === null) || isBusy || !onAddComplement} onClick={onAddComplement}>
            <Plus className="size-4" />
            Añadir complementaria
          </Button>
        </div>
      )}
    />
  )
}
