import { useState } from "react"
import { ClipboardList, Plus, X } from "lucide-react"

import { InventoryPageHeader } from "@/features/inventory/components"
import { Button } from "@/components/ui/button"
import { useGetProviderQuery } from "@/features/inventory/api/provider.inventory"
import { TaskTypesFilters } from "../components/TaskTypesFilters"
import { TaskTypesTable } from "../components/TaskTypesTable"
import { useTaskTypesPage } from "../hooks/useTaskTypesPage"
import { TaskTypeDetailsCard } from "../components/TaskTypeDetailsCard"
import { TaskTypeCreateDialog } from "../components/TaskTypeCreateDialog"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"
import type { UpdateTaskTypeRequest } from "@/features/inventory/api/taskTypesApi"

export function TaskTypesPage() {
  const taskTypesPage = useTaskTypesPage()
  const [selectedTask, setSelectedTask] = useState<TaskTypeTableResponse | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const { data: providers = [], isLoading: isLoadingProviders } = useGetProviderQuery()

  return (
    <section className="flex flex-col gap-6" aria-label="Tareas">
      <InventoryPageHeader
        title="Tareas"
        description="Consulta las tareas y sus relaciones para las órdenes de trabajo."
        action={<Button type="button" onClick={() => setCreateOpen(true)}><Plus /> Nueva tarea</Button>}
      />
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><ClipboardList className="size-4" aria-hidden="true" />Filtros de tareas</div>
        <TaskTypesFilters values={taskTypesPage.filters} providers={providers} isLoadingProviders={isLoadingProviders} onApply={taskTypesPage.applyFilters} onReset={taskTypesPage.resetFilters} />
      </div>
      <TaskTypeCreateDialog providers={providers} open={createOpen} onOpenChange={setCreateOpen} />
      {selectedTask ? (
        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(20rem,0.75fr)] xl:items-start">
          <div className="min-w-0">
            <div className="mb-2 flex justify-end">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedTask(null)}>
                <X />
                Ocultar detalle
              </Button>
            </div>
            <TaskTypesTable rows={taskTypesPage.rows} isLoading={taskTypesPage.isLoading} isError={taskTypesPage.isError} page={taskTypesPage.page} pageSize={taskTypesPage.pageSize} totalPages={taskTypesPage.totalPages} totalElements={taskTypesPage.totalElements} onPageChange={taskTypesPage.setPage} onPageSizeChange={taskTypesPage.setPageSize} onRowClick={setSelectedTask} selectedRowId={selectedTask.id} />
          </div>
          <TaskTypeDetailsCard
            task={selectedTask}
            providers={providers}
            onTaskUpdated={(values: UpdateTaskTypeRequest) => {
              setSelectedTask((current) => current ? {
                ...current,
                ...values,
                provider: providers.find((provider) => provider.id === values.providerId) ?? current.provider,
              } : current)
            }}
          />
        </div>
      ) : (
        <TaskTypesTable rows={taskTypesPage.rows} isLoading={taskTypesPage.isLoading} isError={taskTypesPage.isError} page={taskTypesPage.page} pageSize={taskTypesPage.pageSize} totalPages={taskTypesPage.totalPages} totalElements={taskTypesPage.totalElements} onPageChange={taskTypesPage.setPage} onPageSizeChange={taskTypesPage.setPageSize} onRowClick={setSelectedTask} />
      )}
    </section>
  )
}
