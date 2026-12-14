import { skipToken } from "@reduxjs/toolkit/query"
import { useEffect, useState } from "react"
import { Link2, Loader2, Plus } from "lucide-react"

import { AutocompleteSelect, type AutocompleteOption } from "@/components/general/autocomplete-select"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  useGetAvailableParentsForTaskQuery,
  useGetAvailableTaskTypesToAddQuery,
} from "@/features/inventory/api/taskTypesApi"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"

type TaskTypeAddRelationDialogProps = {
  task: TaskTypeTableResponse
}

export function TaskTypeAddRelationDialog({ task }: TaskTypeAddRelationDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const isParent = task.relationshipType === "PARENT"
  const providerId = task.provider?.id

  const complementsQuery = useGetAvailableTaskTypesToAddQuery(
    open && isParent && providerId ? providerId : skipToken
  )
  const parentsQuery = useGetAvailableParentsForTaskQuery(
    open && !isParent && providerId
      ? { complementTaskId: task.id, providerId }
      : skipToken
  )
  const query = isParent ? complementsQuery : parentsQuery

  // Reset the temporary selection whenever the modal opens or the task changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSelectedId(null), [open, task.id])

  const options: AutocompleteOption<number>[] = isParent
    ? (complementsQuery.data ?? []).map((candidate) => ({
        value: candidate.id,
        label: candidate.name,
        description: `${candidate.provider?.name ?? "Sin proveedor"} · ${candidate.employeePoints} pt · ${candidate.employeePrice} €`,
      }))
    : (parentsQuery.data ?? []).map((candidate) => ({
        value: candidate.id,
        label: candidate.name,
        description: `${candidate.points} pt · ${candidate.price} €`,
      }))

  return (
    <>
      <Button type="button" size="sm" variant="default" onClick={() => setOpen(true)}>
        <Plus />
        {isParent ? "Añadir complementaria" : "Añadir padre"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Link2 />{isParent ? "Añadir tarea complementaria" : "Añadir tarea principal"}</DialogTitle>
            <DialogDescription>
              {isParent
                ? "Selecciona una tarea complementaria disponible para esta tarea principal."
                : "Selecciona un padre válido para esta tarea complementaria."}
            </DialogDescription>
          </DialogHeader>
          {query.isLoading ? (
            <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Cargando tareas disponibles…</div>
          ) : query.isError ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">No se pudieron cargar las tareas disponibles.</p>
          ) : (
            <AutocompleteSelect
              id="task-relation-selection"
              label={isParent ? "Tarea complementaria" : "Tarea padre"}
              options={options}
              value={selectedId}
              onValueChange={setSelectedId}
              placeholder={options.length ? "Selecciona una tarea" : "No hay tareas disponibles"}
              searchPlaceholder="Buscar tarea…"
              emptyText="No se encontraron tareas."
            />
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
            <Button type="button" disabled={!selectedId} title="El endpoint para guardar la relación todavía no está disponible">
              {isParent ? "Añadir complementaria" : "Añadir padre"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
