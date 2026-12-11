import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { WorkerProductionResponse } from "../interface/orange/WorkerProductionResponse"

export type GetProductionWorkersParams = {
  providerId: number
  startDate: string
  endDate: string
}

export const productionWorkersApi = createApi({
  reducerPath: "productionWorkersApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["ProductionWorkers"],
  endpoints: (builder) => ({
    getProductionWorkers: builder.query<WorkerProductionResponse[], GetProductionWorkersParams>({
      query: ({ providerId, startDate, endDate }) => ({
        url: "/web/production/workers",
        method: "GET",
        params: { providerId, startDate, endDate },
      }),
      providesTags: ["ProductionWorkers"],
    }),
  }),
})

export const { useGetProductionWorkersQuery } = productionWorkersApi
