import { useState } from "react"

import { ComplementTaskSelector } from "./ComplementTaskSelector"
import { MainTaskSelector } from "./MainTaskSelector"
import { WorkOrderTasksPanel } from "./WorkOrderTasksPanel"
import { useWorkOrderTaskManagement } from "../hooks/useWorkOrderTaskManagement"
import type { MovistarWorkOrderTaskSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderTaskSummaryResponse"

export function TaskSection({
  workOrderId,
  providerId,
  tasks,
  onTasksChange,
}: {
  workOrderId: number
  providerId?: number
  tasks: MovistarWorkOrderTaskSummaryResponse[]
  onTasksChange: (tasks: MovistarWorkOrderTaskSummaryResponse[]) => void
}) {
  const [mainDialogOpen, setMainDialogOpen] = useState(false)
  const [complementDialogOpen, setComplementDialogOpen] = useState(false)
  const taskManagement = useWorkOrderTaskManagement(workOrderId, providerId, tasks, onTasksChange)

  return (
    <>
      <WorkOrderTasksPanel
        tasks={tasks}
        hasComplement={Boolean(taskManagement.complementTask)}
        onEditMain={() => setMainDialogOpen(true)}
        onAddComplement={() => setComplementDialogOpen(true)}
        isBusy={taskManagement.isUpdating}
      />
      <MainTaskSelector
        key={`main-${mainDialogOpen}-${taskManagement.mainTask?.taskTypeId ?? "none"}`}
        open={mainDialogOpen}
        onOpenChange={setMainDialogOpen}
        currentTask={taskManagement.mainTask}
        taskTypes={taskManagement.taskTypes}
        isLoading={taskManagement.isLoadingTaskTypes}
        isSubmitting={taskManagement.isUpdating}
        error={taskManagement.updateError}
        onSubmit={taskManagement.changeMainTask}
      />
      <ComplementTaskSelector
        key={`complement-${complementDialogOpen}-${taskManagement.mainTask?.taskTypeId ?? "none"}`}
        open={complementDialogOpen}
        onOpenChange={setComplementDialogOpen}
        parentTaskId={taskManagement.mainTask?.taskTypeId}
        isSubmitting={taskManagement.isUpdating}
        error={taskManagement.updateError}
        onSubmit={taskManagement.addComplement}
      />
    </>
  )
}
