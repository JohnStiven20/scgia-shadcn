import { Pencil } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AutocompleteSelect, type AutocompleteOption } from "@/components/general"
import type { ParentTask } from "@/features/interface/worker/movistar/request/WorkOrderTaskManagement"
import type { MovistarWorkOrderTaskSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderTaskSummaryResponse"

export function MainTaskSelector({
  open,
  onOpenChange,
  currentTask,
  taskTypes,
  isLoading,
  isSubmitting,
  error,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentTask?: MovistarWorkOrderTaskSummaryResponse
  taskTypes: ParentTask[]
  isLoading: boolean
  isSubmitting: boolean
  error?: unknown
  onSubmit: (taskId: number) => Promise<void>
}) {
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(currentTask?.taskTypeId ?? null)
  const options = useMemo<AutocompleteOption<number>[]>(
    () => taskTypes.map((task) => ({
      label: task.name,
      value: task.id,
      description: `${task.points.toLocaleString("es-ES")} puntos · ${task.price.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}`,
    })),
    [taskTypes]
  )

  async function submit() {
    if (selectedTaskId == null) return
    await onSubmit(selectedTaskId)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5 text-left">
          <DialogTitle className="flex items-center gap-3 text-base">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Pencil className="size-4" aria-hidden="true" />
            </span>
            Editar tarea principal
          </DialogTitle>
          <DialogDescription className="pl-12">
            Selecciona la nueva tarea principal de la orden.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 px-6 py-6">
          <AutocompleteSelect
            id="main-work-order-task"
            label="Tarea principal"
            options={options}
            value={selectedTaskId}
            onValueChange={setSelectedTaskId}
            placeholder={isLoading ? "Cargando tareas..." : "Buscar tarea principal..."}
            searchPlaceholder="Buscar tarea principal..."
            emptyText="No se encontraron tareas principales."
            visibleCount={6}
            disabled={isLoading || isSubmitting}
          />
          {error ? <p role="alert" className="text-sm text-destructive">No se pudo actualizar la tarea principal.</p> : null}
        </div>
        <DialogFooter className="border-t bg-muted/10 px-6 py-4 sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancelar</Button>
          <Button type="button" onClick={() => void submit()} disabled={selectedTaskId == null || isSubmitting}>{isSubmitting ? "Guardando..." : "Guardar cambios"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
