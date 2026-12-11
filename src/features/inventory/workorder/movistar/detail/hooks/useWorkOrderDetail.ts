import { useLocation, useNavigate, useParams } from "react-router-dom"

import type { ProviderInventory } from "@/features/interface/provider/base/provider.interface"
import type { MovistarWorkOrderSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderSummaryResponse"
import { useGetMovistarWorkOrderDetailQuery } from "../api/workOrderDetailApi"
import { useGetWorkOrderGeneralInformationQuery } from "../../../../workorder/api/webWorkOrderApi"

type WorkOrderDetailLocationState = {
  provider?: ProviderInventory
  workOrder?: MovistarWorkOrderSummaryResponse
}

export function useWorkOrderDetail() {
  const navigate = useNavigate()
  const location = useLocation()
  const { workOrderId } = useParams<{ workOrderId: string }>()
  const state = (location.state as WorkOrderDetailLocationState | null) ?? {}
  const numericId = Number(workOrderId) || 0
  const workerId = state.workOrder?.workerId

  const detailQuery = useGetMovistarWorkOrderDetailQuery(
    { workerId: workerId ?? 0, workOrderId: numericId },
    { skip: workerId == null || numericId <= 0 },
  )
  const generalQuery = useGetWorkOrderGeneralInformationQuery(numericId, {
    skip: numericId <= 0,
  })

  return {
    navigate,
    provider: state.provider,
    workOrder: state.workOrder,
    workOrderId: numericId,
    workerId,
    title: state.workOrder?.externalOrderNumber ?? `Orden de trabajo ${workOrderId ?? ""}`,
    detailQuery,
    generalQuery,
  }
}
