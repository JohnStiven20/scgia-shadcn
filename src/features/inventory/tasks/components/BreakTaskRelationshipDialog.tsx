import { useState } from "react"
import { Unlink } from "lucide-react"

import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useDeleteTaskTypeRelationshipMutation } from "@/features/inventory/api/taskTypesApi"

type BreakTaskRelationshipDialogProps = {
  parentTaskId: number
  complementTaskId: number
  relatedTaskName: string
  onDeleted?: () => void
}

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: unknown }).data
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message
      if (typeof message === "string") return message
    }
  }
  return "No se pudo romper la relación."
}

export function BreakTaskRelationshipDialog({
  parentTaskId,
  complementTaskId,
  relatedTaskName,
  onDeleted,
}: BreakTaskRelationshipDialogProps) {
  const [open, setOpen] = useState(false)
  const [deleteRelationship, deleteState] = useDeleteTaskTypeRelationshipMutation()
  const notifications = useNotifications()

  async function handleDelete() {
    try {
      await deleteRelationship({ parentTaskId, complementTaskId }).unwrap()
      notifications.success("Relación eliminada correctamente.")
      setOpen(false)
      onDeleted?.()
    } catch (error) {
      notifications.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        aria-label={`Romper relación con ${relatedTaskName}`}
        onClick={() => setOpen(true)}
      >
        <Unlink />
      </Button>
      <AlertDialog open={open} onOpenChange={(nextOpen) => !deleteState.isLoading && setOpen(nextOpen)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Romper esta relación?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará la relación entre la tarea principal y «{relatedTaskName}».
              Las tareas, precios, puntos y proveedores no se eliminarán.
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteState.isLoading}>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteState.isLoading}
              onClick={() => void handleDelete()}
            >
              {deleteState.isLoading ? "Eliminando…" : "Romper relación"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
