import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { GetMovistarProductionTasksParams } from "../interface/movistar/GetMovistarProductionTasksParams"
import type { MovistarTaskProductionResponse } from "../interface/movistar/MovistarTaskProductionResponse"

export const movistarProductionApi = createApi({
  reducerPath: "movistarProductionApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["MovistarProduction"],
  endpoints: (builder) => ({
    getMovistarProductionTasks: builder.query<
      MovistarTaskProductionResponse[],
      GetMovistarProductionTasksParams
    >({
      query: ({ providerId, startDate, endDate }) => ({
        url: "/web/production/movistar/tasks",
        method: "GET",
        params: { providerId, startDate, endDate },
      }),
      providesTags: ["MovistarProduction"],
    }),
  }),
})

export const { useGetMovistarProductionTasksQuery } = movistarProductionApi
