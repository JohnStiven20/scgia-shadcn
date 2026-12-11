import type { WorkOrderReviewStatus, WorkOrderStatus } from "../types"

export interface WorkOrderProvider {
  id: number
  name: string
}

export interface WorkOrderGeneralInformation {
  id: number
  externalOrderNumber: string
  provider: WorkOrderProvider | null
  status: WorkOrderStatus
  reviewStatus?: WorkOrderReviewStatus | null
  fixedPhoneNumber: string
  address: string | null
  createdDate: string
  notes: string | null
}
