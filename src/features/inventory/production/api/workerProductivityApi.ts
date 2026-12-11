import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type {
  WorkerProductivityMode,
  WorkerProductivityResponse,
} from "../interface/WorkerProductivityResponse"

export type GetWorkerProductivityParams = {
  workerId: number
  providerId: number
  startDate: string
  endDate: string
  mode: WorkerProductivityMode
}

export const workerProductivityApi = createApi({
  reducerPath: "workerProductivityApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["WorkerProductivity"],
  endpoints: (builder) => ({
    getWorkerProductivity: builder.query<WorkerProductivityResponse, GetWorkerProductivityParams>({
      query: ({ workerId, providerId, startDate, endDate, mode }) => ({
        url: `/web/production/workers/${workerId}/productivity/${mode === "EMPLOYEE" ? "employee" : "company"}`,
        method: "GET",
        params: { providerId, startDate, endDate },
      }),
      providesTags: (_result, _error, { workerId, providerId, mode }) => [
        { type: "WorkerProductivity", id: `${providerId}-${workerId}-${mode}` },
      ],
    }),
  }),
})

export const { useGetWorkerProductivityQuery } = workerProductivityApi
