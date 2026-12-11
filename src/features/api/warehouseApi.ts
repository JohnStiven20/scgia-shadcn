import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { WarehouseInventorySummary } from "@/features/inventory/interface/WarehouseInventorySummary"

export interface WarehouseResponse {
  name: string
  id: number
}

export const warehouseApi = createApi({
  reducerPath: "warehouseApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Warehouse"],

  endpoints: (builder) => ({
    getActiveWarehouses: builder.query<WarehouseResponse[], void>({
      query: () => ({
        url: "/warehouse/active",
        method: "GET",
      }),
      providesTags: ["Warehouse"],
    }),
    getWarehouseInventorySummary: builder.query<WarehouseInventorySummary[], number>({
      query: (providerId) => ({
        url: "/warehouse/inventory-summary",
        method: "GET",
        params: { providerId },
      }),
      providesTags: ["Warehouse"],
    }),
  }),
})

export const {
  useGetActiveWarehousesQuery,
  useGetWarehouseInventorySummaryQuery,
} = warehouseApi
