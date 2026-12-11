import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type {
  ProductionSummaryResponse,
  WorkerProductionResponse,
  WorkOrderTaskProductionResponse,
} from "../interface/common/ProductionResponses"

export type ProductionRangeParams = {
  providerId: number
  startDate: string
  endDate: string
}

export const productionApi = createApi({
  reducerPath: "productionApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Production"],
  endpoints: (builder) => ({
    getProductionSummary: builder.query<ProductionSummaryResponse, ProductionRangeParams>({
      query: (params) => ({ url: "/web/production/summary", method: "GET", params }),
      providesTags: ["Production"],
    }),
    getProductionTasks: builder.query<WorkOrderTaskProductionResponse[], ProductionRangeParams>({
      query: (params) => ({ url: "/web/production/tasks", method: "GET", params }),
      providesTags: ["Production"],
    }),
    getProductionWorkers: builder.query<WorkerProductionResponse[], ProductionRangeParams>({
      query: (params) => ({ url: "/web/production/workers", method: "GET", params }),
      providesTags: ["Production"],
    }),
  }),
})

export const {
  useGetProductionSummaryQuery,
  useGetProductionTasksQuery,
  useGetProductionWorkersQuery: useGetCommonProductionWorkersQuery,
} = productionApi
