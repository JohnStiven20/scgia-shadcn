import { Info, ListPlus, Plus } from "lucide-react"
import { skipToken } from "@reduxjs/toolkit/query"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGetComplementTasksQuery } from "../../../api/webWorkOrderApi"
import type { ComplementTask } from "@/features/interface/worker/movistar/request/WorkOrderTaskManagement"

export function ComplementTaskSelector({
  open,
  onOpenChange,
  parentTaskId,
  isSubmitting,
  error,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  parentTaskId?: number
  isSubmitting: boolean
  error?: unknown
  onSubmit: (task: ComplementTask) => Promise<void>
}) {
  const { data: complements = [], isLoading, isError } = useGetComplementTasksQuery(open && parentTaskId ? parentTaskId : skipToken)
  const [selectedTaskId, setSelectedTaskId] = React.useState("")
  const selectedTaskName = complements.find((task) => String(task.id) === selectedTaskId)?.name
  const hasComplements = complements.length > 0

  async function submit() {
    const selected = complements.find((task) => String(task.id) === selectedTaskId)
    if (!selected) return
    await onSubmit(selected)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b bg-muted/20 px-6 py-5 text-left">
          <DialogTitle className="flex items-center gap-3 text-base">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Plus className="size-4" aria-hidden="true" />
            </span>
            Añadir tarea complementaria
          </DialogTitle>
          <DialogDescription className="pl-12">
            Selecciona una tarea compatible con la tarea principal de esta orden.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 px-6 py-6">
          {isLoading ? (
            <div className="h-11 animate-pulse rounded-md bg-muted" aria-label="Cargando tareas complementarias" />
          ) : isError || error ? (
            <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>No se pudieron cargar o añadir las tareas complementarias.</span>
            </div>
          ) : hasComplements ? (
            <>
              <label htmlFor="complement-task-select" className="text-sm font-medium">Tarea complementaria</label>
              <Select value={selectedTaskId} onValueChange={(value) => setSelectedTaskId(value ?? "")} disabled={isSubmitting}>
                <SelectTrigger id="complement-task-select" className="h-11 w-full">
                  <SelectValue placeholder="Selecciona una complementaria">{selectedTaskName}</SelectValue>
                </SelectTrigger>
                <SelectContent>{complements.map((task) => <SelectItem key={task.id} value={String(task.id)}>{task.name}</SelectItem>)}</SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Las opciones disponibles las determina el backend.</p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed bg-muted/20 px-5 py-7 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ListPlus className="size-5" aria-hidden="true" />
              </span>
              <p className="text-sm font-medium">Sin tareas complementarias</p>
              <p className="max-w-sm text-xs text-muted-foreground">Esta tarea principal no tiene tareas complementarias disponibles.</p>
            </div>
          )}
        </div>
        <DialogFooter className="border-t bg-muted/10 px-6 py-4 sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cerrar</Button>
          {hasComplements && !isError && !error ? <Button type="button" onClick={() => void submit()} disabled={!selectedTaskId || isSubmitting}>{isSubmitting ? "Añadiendo..." : "Añadir tarea"}</Button> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
