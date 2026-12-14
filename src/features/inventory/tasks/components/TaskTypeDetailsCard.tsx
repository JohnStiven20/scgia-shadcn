import { skipToken } from "@reduxjs/toolkit/query"
import { useState } from "react"
import { Check, GitBranch, Link2, Loader2, Network, UsersRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGetTaskTypeRelationshipsQuery } from "@/features/inventory/api/taskTypesApi"
import type { UpdateTaskTypeRequest } from "@/features/inventory/api/taskTypesApi"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"
import type { ProviderInventory } from "@/features/interface/provider/base/provider.interface"
import { TaskTypeEditDialog } from "./TaskTypeEditDialog"
import { BreakTaskRelationshipDialog } from "./BreakTaskRelationshipDialog"
import { TaskTypeAddRelationDialog } from "./TaskTypeAddRelationDialog"

type TaskTypeDetailsCardProps = {
  task: TaskTypeTableResponse | null
  providers: ProviderInventory[]
  onTaskUpdated: (values: UpdateTaskTypeRequest) => void
}

const numberFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 })
const moneyFormatter = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" })

export function TaskTypeDetailsCard({ task, providers, onTaskUpdated }: TaskTypeDetailsCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const relationshipsQuery = useGetTaskTypeRelationshipsQuery(task?.id ?? skipToken)
  const relationships = relationshipsQuery.data
  const relatedTasks = relationships?.relationshipType === "COMPLEMENTARY"
    ? relationships.parents
    : relationships?.complements ?? []
  const relatedTitle = relationships?.relationshipType === "COMPLEMENTARY"
    ? "Usada como complementaria en"
    : "Tareas complementarias"

  if (!task) {
    return (
      <Card className="min-h-[28rem]">
        <CardContent className="grid h-full min-h-[28rem] place-items-center p-8 text-center">
          <div className="max-w-xs">
            <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-muted">
              <Network className="size-5 text-muted-foreground" />
            </div>
            <p className="font-medium">Selecciona una tarea</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Aquí verás sus precios, puntos y relaciones.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-fit min-w-0 w-full lg:sticky lg:top-4">
      <CardHeader className="gap-3 border-b">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="min-w-0">
            <CardTitle className="break-words text-lg" title={task.name}>{task.name}</CardTitle>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="gap-1.5 text-emerald-700"><Check /> Activa</Badge>
              <Badge variant="secondary">{task.provider?.name ?? "Sin proveedor"}</Badge>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Editar tarea
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border bg-blue-50/60 p-3 dark:bg-blue-950/20">
            <p className="text-xs text-muted-foreground">Empleado</p>
            <p className="mt-1 font-semibold text-blue-700">{numberFormatter.format(task.employeePoints)} pt</p>
            <p className="text-sm font-medium text-blue-700">{moneyFormatter.format(task.employeePrice)}</p>
          </div>
          <div className="rounded-lg border bg-orange-50/70 p-3 dark:bg-orange-950/20">
            <p className="text-xs text-muted-foreground">Empresa</p>
            <p className="mt-1 font-semibold text-orange-700">{numberFormatter.format(task.companyPoints)} pt</p>
            <p className="text-sm font-medium text-orange-700">{moneyFormatter.format(task.companyPrice)}</p>
          </div>
        </div>

        <div className="rounded-lg border">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <span className="flex items-center gap-2 text-sm font-medium">
              {task.relationshipType === "PARENT" ? <GitBranch className="size-4" /> : <Link2 className="size-4" />}
              Relación
            </span>
            <Badge variant="outline">{task.relationshipType === "PARENT" ? "Principal" : "Complementaria"}</Badge>
          </div>
          <div className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="text-muted-foreground">Relacionadas</span>
            <span className="font-medium">{relatedTasks.length}</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="min-w-0 break-words text-sm font-semibold">{relatedTitle}</h3>
              <Badge variant="secondary">{relatedTasks.length}</Badge>
            </div>
            <TaskTypeAddRelationDialog task={task} />
          </div>
          {relationshipsQuery.isLoading ? (
            <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Cargando relaciones…
            </div>
          ) : relationshipsQuery.isError ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              No se pudieron cargar las relaciones.
            </p>
          ) : relatedTasks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Esta tarea no tiene relaciones activas.
            </div>
          ) : (
            <ul className="divide-y rounded-lg border">
              {relatedTasks.map((relatedTask) => (
                <li key={relatedTask.id} className="flex items-center justify-between gap-3 p-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <UsersRound className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 truncate font-medium" title={relatedTask.name}>{relatedTask.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <Badge variant="secondary">{relatedTask.provider?.name ?? "—"}</Badge>
                    <BreakTaskRelationshipDialog
                      parentTaskId={relationships?.relationshipType === "COMPLEMENTARY" ? relatedTask.id : task.id}
                      complementTaskId={relationships?.relationshipType === "COMPLEMENTARY" ? task.id : relatedTask.id}
                      relatedTaskName={relatedTask.name}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
      <TaskTypeEditDialog task={task} providers={providers} open={editOpen} onOpenChange={setEditOpen} onSaved={onTaskUpdated} />
    </Card>
  )
}
