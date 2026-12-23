import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { WorkerLookupResponse } from "@/features/interface/worker/response/worker-response-interface"

export type SearchWorkerLookupParams = {
  search?: string
}

export type SearchAccountLookupParams = {
  search?: string
}

export type AccountLookupResponse = {
  id: number
  name: string
  surname: string
}

export type AssignWorkerToAccountParams = {
  accountId: number
  workerId: number | null
}

export const commonApi = createApi({
  reducerPath: "commonApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["WorkerLookup", "AccountLookup", "AccountWorker"],
  endpoints: (builder) => ({
    findTop5WorkersByNameOrSurname: builder.query<
      WorkerLookupResponse[],
      SearchWorkerLookupParams | void
    >({
      query: (params) => ({
        url: "/worker",
        method: "GET",
        params: {
          search: params?.search ?? "",
        },
      }),
      providesTags: ["WorkerLookup"],
    }),
    findTop5AccountsByUsername: builder.query<
      AccountLookupResponse[],
      SearchAccountLookupParams | void
    >({
      query: (params) => ({
        url: "/account",
        method: "GET",
        params: {
          search: params?.search ?? "",
        },
      }),
      providesTags: ["AccountLookup"],
    }),
    getAccountWorker: builder.query<AccountLookupResponse | undefined, number>({
      query: (accountId) => ({
        url: `/account/${accountId}/worker`,
        method: "GET",
      }),
      providesTags: (_result, _error, accountId) => [
        { type: "AccountWorker", id: accountId },
      ],
    }),
    assignWorkerToAccount: builder.mutation<
      void,
      AssignWorkerToAccountParams
    >({
      query: ({ accountId, workerId }) => ({
        url: `/account/${accountId}/worker`,
        method: "PUT",
        body: {
          workerId,
        },
      }),
      invalidatesTags: (_result, _error, { accountId }) => [
        "AccountLookup",
        { type: "AccountWorker", id: accountId },
      ],
    }),
  }),
})

export const {
  useFindTop5WorkersByNameOrSurnameQuery,
  useFindTop5AccountsByUsernameQuery,
  useGetAccountWorkerQuery,
  useAssignWorkerToAccountMutation,
} = commonApi
