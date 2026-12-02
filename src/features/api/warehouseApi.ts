import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"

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
  }),
})

export const { useGetActiveWarehousesQuery } = warehouseApi
