import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { UpdateWorkerSettingsRequest } from "../interface/request/updateWorkerSettingsRequest"
import type { WorkerSettings } from "../interface/types/workerSettings"

export type WorkerSettingsResponse = WorkerSettings
export type InstallationMode = "BACKPACK" | "SHARED_WAREHOUSE"

export const workerSettingApi = createApi({
  reducerPath: "workerSettingApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["WorkerSetting", "InstallationMode"],

  endpoints: (builder) => ({
    getWorkerSettings: builder.query<WorkerSettingsResponse, number>({
      query: (workerId) => ({
        url: `/worker/${workerId}/settings`,
        method: "GET",
      }),

      providesTags: (_result, _error, workerId) => [
        { type: "WorkerSetting" as const, id: workerId },
      ],
    }),
    getInstallationModes: builder.query<InstallationMode[], void>({
      query: () => ({
        url: "/worker/installation-modes",
        method: "GET",
      }),

      providesTags: ["InstallationMode"],
    }),
    updateWorkerSettings: builder.mutation<
      void,
      UpdateWorkerSettingsRequest
    >({
      query: ({ workerId, settings }) => ({
        url: `/setting/workers/${workerId}/settings/bulk`,
        method: "PUT",
        body: { settings },
      }),
      invalidatesTags: (_result, _error, { workerId }) => [
        { type: "WorkerSetting" as const, id: workerId },
      ],
    }),
  }),
})

export const {
  useGetWorkerSettingsQuery,
  useGetInstallationModesQuery,
  useUpdateWorkerSettingsMutation,
} = workerSettingApi
