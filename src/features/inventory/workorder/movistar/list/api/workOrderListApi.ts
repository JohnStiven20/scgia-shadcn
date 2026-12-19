import { createApi } from "@reduxjs/toolkit/query/react"
import { baseQueryWithAuth } from "@/api/rtkBaseQuery.ts"
import type { MovistarWorkOrderSummaryResponse } from "@/features/interface/worker/movistar/response/MovistarWorkOrderSummaryResponse.ts"
import type { PageResponse } from "@/types/api/page-response.ts"
import type { GetMovistarWorkOrdersParams } from "@/features/interface/worker/movistar/request/GetMovistarWorkOrdersParams.ts"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"

export type ExportWorkOrdersParams = {
  startDate: string
  endDate: string
  workerId?: number
  providerId: number
  taskTypeId?: number
}

export const movistarWorkOrderApi = createApi({
  reducerPath: "movistarWorkOrderApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["MovistarWorkOrder"],

  endpoints: (builder) => ({
    getMovistarWorkOrderTaskTypes: builder.query<
      PageResponse<TaskTypeTableResponse>,
      number
    >({
      query: (providerId) => ({
        url: "/web/inventory/task-types/table",
        method: "GET",
        params: {
          providerId,
          page: 0,
          size: 100,
          sort: "name,asc",
        },
      }),
      providesTags: ["MovistarWorkOrder"],
    }),
    getMovistarWorkOrders: builder.query<
      PageResponse<MovistarWorkOrderSummaryResponse>,
      GetMovistarWorkOrdersParams
    >({
      query: ({
        providerId,
        startDate,
        endDate,
        externalOrderNumber,
        workerId,
        taskTypeId,
        page = 0,
        size = 10,
      }) => ({
        url: "/web/inventory/movistar/work-order/list",
        method: "GET",
        params: {
          providerId,
          startDate,
          endDate,
          externalOrderNumber,
          workerId,
          taskTypeId,
          page,
          size,
        },
      }),

      providesTags: (result) => [
        { type: "MovistarWorkOrder" as const, id: "LIST" },
        ...(result?.content.map((order) => ({
          type: "MovistarWorkOrder" as const,
          id: order.id,
        })) ?? []),
      ],
    }),
    exportWorkOrders: builder.query<Blob, ExportWorkOrdersParams>({
      query: ({ startDate, endDate, workerId, providerId, taskTypeId }) => ({
        url: "/inventory/work-orders/export.xlsx",
        method: "GET",
        params: {
          startDate,
          endDate,
          providerId,
          ...(workerId ? { workerId } : {}),
          ...(taskTypeId ? { taskTypeId } : {}),
        },
        timeout: 120000,
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
})

export const {
  useGetMovistarWorkOrderTaskTypesQuery,
  useGetMovistarWorkOrdersQuery,
  useLazyExportWorkOrdersQuery,
} = movistarWorkOrderApi
