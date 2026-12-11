import { createColumnHelper } from "@tanstack/react-table"
import { Pencil, Plus, Trash2, UserRound, UsersRound } from "lucide-react"
import { useState } from "react"

import { DataTable, DataTableColumnHeader } from "@/components/data-table/data-table"
import type { DataTableFeatures } from "@/components/data-table/data-table-features"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGetAssignableWorkersQuery } from "@/features/inventory/assignment/api/assignmentApi"
import {
  useAddComplementaryWorkerMutation,
  useChangeWorkOrderWorkerMutation,
  useRemoveComplementaryWorkerMutation,
} from "@/features/inventory/workorder/api/webWorkOrderApi"
import type { MovistarWorkOrderSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderSummaryResponse"

type WorkOrderWorkerRow = {
  id: string
  workerId: number
  name: string
  role: string
  employeeCode: string
}

const columnHelper = createColumnHelper<DataTableFeatures, WorkOrderWorkerRow>()

function getWorkers(workOrder?: MovistarWorkOrderSummaryResponse): WorkOrderWorkerRow[] {
  if (!workOrder) return []
  const workers: WorkOrderWorkerRow[] = []
  if (workOrder.workerName) {
    workers.push({ id: `main-${workOrder.workerId}`, workerId: workOrder.workerId, name: `${workOrder.workerName} ${workOrder.surname}`.trim(), role: "Principal", employeeCode: "" })
  }
  if (workOrder.complementaryWorker) {
    workers.push({ id: `complementary-${workOrder.complementaryWorker.workerId}`, workerId: workOrder.complementaryWorker.workerId, name: `${workOrder.complementaryWorker.firstName} ${workOrder.complementaryWorker.surname}`.trim(), role: "Complementario", employeeCode: workOrder.complementaryWorker.employeeCode })
  }
  return workers
}

type WorkOrderWorkersPanelProps = {
  workOrderId: number
  workOrder?: MovistarWorkOrderSummaryResponse
  onWorkOrderChange: (workOrder: MovistarWorkOrderSummaryResponse) => void
}

export function WorkOrderWorkersPanel({ workOrderId, workOrder, onWorkOrderChange }: WorkOrderWorkersPanelProps) {
  const workers = getWorkers(workOrder)
  const { data: availableWorkers = [], isLoading: isLoadingWorkers } = useGetAssignableWorkersQuery()
  const [addComplementary] = useAddComplementaryWorkerMutation()
  const [changeWorker] = useChangeWorkOrderWorkerMutation()
  const [removeComplementary] = useRemoveComplementaryWorkerMutation()
  const [dialog, setDialog] = useState<"add" | "edit" | null>(null)
  const [selectedWorkerId, setSelectedWorkerId] = useState("")
  const [currentWorkerId, setCurrentWorkerId] = useState<number | null>(null)
  const [workerToRemove, setWorkerToRemove] = useState<WorkOrderWorkerRow | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const columns = columnHelper.columns([
    columnHelper.display({ id: "index", header: "#", size: 55, minSize: 45, cell: ({ row }) => row.index + 1 }),
    columnHelper.accessor("name", {
      header: ({ column }) => <DataTableColumnHeader column={column} title="Trabajador" className="px-0" />,
      size: 300,
      minSize: 220,
      cell: ({ row }) => <div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground"><UserRound className="size-3.5" /></span><span className="font-medium">{row.original.name}</span></div>,
    }),
    columnHelper.accessor("role", { header: ({ column }) => <DataTableColumnHeader column={column} title="Tipo" className="px-0" />, size: 190, minSize: 140 }),
    columnHelper.accessor("employeeCode", { header: ({ column }) => <DataTableColumnHeader column={column} title="Código" className="px-0" />, size: 160, minSize: 120, cell: ({ row }) => row.original.employeeCode || "—" }),
    columnHelper.display({
      id: "actions",
      header: "Acciones",
      size: 130,
      minSize: 110,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-xs" aria-label={`Editar ${row.original.name}`} onClick={() => { setCurrentWorkerId(row.original.workerId); setSelectedWorkerId(""); setDialog("edit") }}><Pencil className="size-3.5" /></Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={row.original.role !== "Complementario"}
            title={row.original.role === "Complementario" ? "Eliminar trabajador complementario" : "El trabajador principal no se puede eliminar"}
            aria-label={row.original.role === "Complementario" ? `Eliminar ${row.original.name}` : "El trabajador principal no se puede eliminar"}
            onClick={() => row.original.role === "Complementario" && setWorkerToRemove(row.original)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    }),
  ])

  async function handleSaveWorker() {
    const newWorkerId = Number(selectedWorkerId)
    if (!newWorkerId) return
    setIsSaving(true)
    try {
      if (dialog === "add") {
        await addComplementary({ workOrderId, workerId: newWorkerId }).unwrap()
        const selected = availableWorkers.find((worker) => worker.id === newWorkerId)
        if (selected && workOrder) onWorkOrderChange({ ...workOrder, complementaryWorker: { workerId: selected.id, firstName: selected.name, surname: selected.surname, employeeCode: "" } })
      } else if (dialog === "edit" && currentWorkerId != null) {
        await changeWorker({ workOrderId, currentWorkerId, newWorkerId }).unwrap()
        const selected = availableWorkers.find((worker) => worker.id === newWorkerId)
        if (selected && workOrder) {
          onWorkOrderChange(currentWorkerId === workOrder.workerId
            ? { ...workOrder, workerId: selected.id, workerName: selected.name, surname: selected.surname }
            : { ...workOrder, complementaryWorker: { workerId: selected.id, firstName: selected.name, surname: selected.surname, employeeCode: "" } })
        }
      }
      setDialog(null)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleRemove() {
    if (!workerToRemove || !workOrder?.complementaryWorker) return
    setIsSaving(true)
    try {
      await removeComplementary({ workOrderId, workerId: workerToRemove.workerId }).unwrap()
      onWorkOrderChange({ ...workOrder, complementaryWorker: null })
      setWorkerToRemove(null)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={workers}
        getRowId={(row) => row.id}
        pageSize={10}
        pageSizeOptions={[10, 20, 50]}
        ariaLabel="Trabajadores de la orden de trabajo"
        emptyMessage="No hay trabajadores asignados a esta orden."
        renderToolbar={() => (
          <div className="flex items-center gap-2">
            <UsersRound className="size-5 text-primary" aria-hidden="true" />
            <span className="font-semibold">Trabajadores ({workers.length})</span>
            {!workOrder?.complementaryWorker ? <Button type="button" size="sm" className="ml-auto" onClick={() => { setSelectedWorkerId(""); setDialog("add") }}><Plus className="size-4" /> Añadir complementario</Button> : null}
          </div>
        )}
      />
      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b bg-muted/20 px-6 py-5 text-left">
            <DialogTitle className="flex items-center gap-3 text-base">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UserRound className="size-4" aria-hidden="true" />
              </span>
              <span>{dialog === "add" ? "Añadir trabajador complementario" : "Editar trabajador"}</span>
            </DialogTitle>
            <DialogDescription className="pl-12">
              {dialog === "add" ? "Asigna un segundo técnico a esta orden de trabajo." : "Sustituye el trabajador asignado a esta orden."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 px-6 py-6">
            <Label htmlFor="work-order-worker">Trabajador</Label>
            <Select value={selectedWorkerId} onValueChange={(value) => setSelectedWorkerId(value ?? "")} disabled={isLoadingWorkers || isSaving}>
              <SelectTrigger id="work-order-worker" className="h-11 w-full">
                <SelectValue placeholder={isLoadingWorkers ? "Cargando trabajadores..." : "Selecciona un trabajador"} />
              </SelectTrigger>
              <SelectContent>
                {availableWorkers.filter((worker) => worker.id !== workOrder?.workerId && worker.id !== workOrder?.complementaryWorker?.workerId).map((worker) => (
                  <SelectItem key={worker.id} value={String(worker.id)}>{worker.name} {worker.surname}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Solo se muestran trabajadores activos disponibles.</p>
          </div>
          <DialogFooter className="border-t bg-muted/10 px-6 py-4 sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setDialog(null)} disabled={isSaving}>Cancelar</Button>
            <Button type="button" disabled={!selectedWorkerId || isSaving} onClick={() => void handleSaveWorker()}>{isSaving ? "Guardando..." : dialog === "add" ? "Añadir trabajador" : "Guardar cambios"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={workerToRemove !== null} onOpenChange={(open) => !open && !isSaving && setWorkerToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar trabajador complementario?</AlertDialogTitle>
            <AlertDialogDescription>
              Vas a eliminar a <strong>{workerToRemove?.name}</strong> de esta orden. Se actualizarán las asignaciones de sus tareas y esta acción no se puede deshacer desde esta pantalla.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={isSaving} onClick={() => void handleRemove()}>
              {isSaving ? "Eliminando..." : "Sí, eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
