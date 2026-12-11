import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { SpecificModelAvailabilityDistributionResponse } from "@/features/interface/products/availabilityDistribution"

export const specificModelAvailabilityDistributionApi = createApi({
  reducerPath: "specificModelAvailabilityDistributionApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["SpecificModelAvailabilityDistribution"],
  endpoints: (builder) => ({
    getSpecificModelAvailabilityDistribution: builder.query<
      SpecificModelAvailabilityDistributionResponse,
      { warehouseId: number; providerId?: number }
    >({
      query: ({ warehouseId, providerId }) => ({
        url: "/telecomunication-model/models/specific/availability-distribution",
        method: "GET",
        params: {
          warehouseId,
          ...(providerId ? { providerId } : {}),
        },
      }),
      providesTags: (_result, _error, { warehouseId, providerId }) => [
        {
          type: "SpecificModelAvailabilityDistribution",
          id: `${warehouseId}-${providerId ?? "all"}`,
        },
      ],
    }),
  }),
})

export const {
  useGetSpecificModelAvailabilityDistributionQuery,
} = specificModelAvailabilityDistributionApi
