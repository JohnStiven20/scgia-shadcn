import { useEffect, useState } from "react"
import { UserRound, Link2 } from "lucide-react"

import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useGlobalError } from "@/hooks"
import {
  useAssignWorkerToAccountMutation,
  useGetAccountWorkerQuery,
} from "@/api/commonApi"
import { useGetAssignableWorkersQuery } from "@/features/inventory/assignment/api/assignmentApi"

type AccountWorkerAssignmentProps = {
  accountId: number
  canUpdate: boolean
}

export function AccountWorkerAssignment({
  accountId,
  canUpdate,
}: AccountWorkerAssignmentProps) {
  const notifications = useNotifications()
  const { handleError } = useGlobalError()
  const [selectedWorkerId, setSelectedWorkerId] = useState("")
  const {
    data: assignedWorker,
    isLoading: isLoadingAssignedWorker,
  } = useGetAccountWorkerQuery(accountId)
  const { data: workers = [], isLoading: isLoadingWorkers } =
    useGetAssignableWorkersQuery()
  const [assignWorkerToAccount, { isLoading: isSaving }] =
    useAssignWorkerToAccountMutation()
  const selectedWorker = workers.find(
    (worker) => String(worker.id) === selectedWorkerId
  )

  useEffect(() => {
    setSelectedWorkerId(assignedWorker ? String(assignedWorker.id) : "")
  }, [assignedWorker])

  async function handleAssign() {
    if (!canUpdate || !selectedWorkerId) return

    try {
      await assignWorkerToAccount({
        accountId,
        workerId: Number(selectedWorkerId),
      }).unwrap()
      notifications.success("Trabajador asignado a la cuenta correctamente.")
    } catch (error) {
      handleError(error, "No se pudo asignar el trabajador a la cuenta.")
    }
  }

  return (
    <Card className="border-border/80 py-3 [--card-spacing:--spacing(4)]">
      <CardHeader className="border-b pb-4">
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-blue-50 p-2 text-blue-700">
            <Link2 className="size-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Trabajador vinculado</h2>
            <p className="text-xs text-muted-foreground">
              Asigna el trabajador asociado a esta cuenta de usuario.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 pt-4">
        <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
          <span className="text-muted-foreground">Trabajador actual: </span>
          <span className="font-medium">
            {isLoadingAssignedWorker
              ? "Cargando..."
              : assignedWorker
                ? `${assignedWorker.name} ${assignedWorker.surname}`
                : "Sin trabajador asignado"}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="grid gap-2">
          <label htmlFor="account-worker" className="text-sm font-medium">
            Trabajador
          </label>
          <Select
            value={selectedWorkerId}
            onValueChange={(value) => setSelectedWorkerId(value ?? "")}
            disabled={
              !canUpdate || isLoadingWorkers || isLoadingAssignedWorker || isSaving
            }
          >
            <SelectTrigger id="account-worker" className="w-full">
              <span className="flex min-w-0 items-center gap-2 truncate">
                <UserRound className="size-4 shrink-0 text-muted-foreground" />
                <SelectValue>
                  {selectedWorker
                    ? `${selectedWorker.name} ${selectedWorker.surname}`
                    : "Selecciona un trabajador"}
                </SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent>
              {workers.length ? (
                workers.map((worker) => (
                  <SelectItem key={worker.id} value={String(worker.id)}>
                    {worker.name} {worker.surname}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  {isLoadingWorkers
                    ? "Cargando trabajadores..."
                    : "No hay trabajadores disponibles."}
                </div>
              )}
            </SelectContent>
          </Select>
          {!canUpdate ? (
            <p className="text-xs text-muted-foreground">
              No tienes permisos para modificar esta vinculación.
            </p>
          ) : null}
        </div>
        <Button
          type="button"
          onClick={handleAssign}
          disabled={
            !canUpdate ||
            !selectedWorkerId ||
            isSaving ||
            isLoadingWorkers ||
            isLoadingAssignedWorker
          }
        >
          <Link2 />
          {isSaving ? "Asignando..." : "Asignar trabajador"}
        </Button>
        </div>
      </CardContent>
    </Card>
  )
}
