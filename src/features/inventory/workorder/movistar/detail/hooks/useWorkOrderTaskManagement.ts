import { skipToken } from "@reduxjs/toolkit/query"
import {
  useAddComplementTaskMutation,
  useGetParentTasksQuery,
  useUpdateMainTaskMutation,
} from "../../../api/webWorkOrderApi"
import type { MovistarWorkOrderTaskSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderTaskSummaryResponse"
import type { ComplementTask } from "@/features/interface/worker/movistar/request/WorkOrderTaskManagement"

export function useWorkOrderTaskManagement(
  workOrderId: number,
  providerId: number | undefined,
  tasks: MovistarWorkOrderTaskSummaryResponse[],
  onTasksChange: (tasks: MovistarWorkOrderTaskSummaryResponse[]) => void,
) {
  const { data: taskTypes = [], isLoading: isLoadingTaskTypes } = useGetParentTasksQuery(providerId ?? skipToken)
  const [updateMainTask, updateMainState] = useUpdateMainTaskMutation()
  const [addComplementTask, addComplementState] = useAddComplementTaskMutation()

  const mainTask = tasks.find((task) => task.parentDetailId === null)
  const complementTask = tasks.find((task) => task.parentDetailId !== null)

  async function changeMainTask(taskId: number) {
    await updateMainTask({ workOrderId, body: { taskId } }).unwrap()
    const selectedTask = taskTypes.find((task) => task.id === taskId)
    if (selectedTask && mainTask) {
      onTasksChange([
        { ...mainTask, taskTypeId: selectedTask.id, taskName: selectedTask.name },
      ])
    }
  }

  async function addComplement(task: ComplementTask) {
    await addComplementTask({ workOrderId, body: { complementTaskId: task.id } }).unwrap()
    onTasksChange([
      ...tasks,
      {
        detailId: -task.id,
        taskTypeId: task.id,
        taskName: task.name,
        parentDetailId: mainTask?.detailId ?? null,
        points: task.points,
      },
    ])
  }

  return {
    mainTask,
    complementTask,
    taskTypes,
    isLoadingTaskTypes,
    changeMainTask,
    addComplement,
    isUpdating: updateMainState.isLoading || addComplementState.isLoading,
    updateError: updateMainState.error ?? addComplementState.error,
  }
}
