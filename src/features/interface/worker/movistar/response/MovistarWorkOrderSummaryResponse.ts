import type { WorkOrderReviewStatus, WorkOrderStatus } from "@/features/interface/work-orders/types"
import type { MovistarWorkOrderTaskSummaryResponse } from "./MovistarWorkOrderTaskSummaryResponse"
import type { MovistarComplementaryWorkerResponse } from "./MovistarComplementaryWorkerResponse"

export interface MovistarWorkOrderSummaryResponse {
  id: number
  externalOrderNumber: string
  taskTypeId: number
  taskType: string
  fixedPhoneNumber: string | null
  address: string | null
  status: WorkOrderStatus
  reviewStatus?: WorkOrderReviewStatus | null
  createdAt: string
  finishedAt: string | null
  workerId: number
  workerName: string
  surname: string
  notes: string
  tasks?: MovistarWorkOrderTaskSummaryResponse[]
  complementaryWorker?: MovistarComplementaryWorkerResponse | null
}
