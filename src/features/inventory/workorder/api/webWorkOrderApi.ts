import { createApi } from "@reduxjs/toolkit/query/react"
import { baseQueryWithAuth } from "@/api/rtkBaseQuery.ts"
import type { WorkOrderGeneralInformation } from "@/features/interface/work-orders/general/WorkOrderGeneralInformation"
import type { AddComplementTaskRequest, ComplementTask, MainTaskUpdateRequest } from "@/features/interface/worker/movistar/request/WorkOrderTaskManagement"
import type { ParentTask } from "@/features/interface/worker/movistar/request/WorkOrderTaskManagement"
import type { WorkOrderAvailableProductsResponse } from "@/features/interface/work-orders/available-products"
import type { WorkOrderReviewStatus } from "@/features/interface/work-orders/types"

export interface AddTelecommunicationItemParams {
  workOrderId: number
  workerId: number
  uniqueCode: string
}

export type UpdateWorkOrderGeneralInformationRequest = {
  externalOrderNumber: string
  fixedPhoneNumber: string
  reviewStatus: WorkOrderReviewStatus
  address?: string
  notes?: string
}

export type UpdateWorkOrderGeneralInformationParams = {
  workOrderId: number
  body: UpdateWorkOrderGeneralInformationRequest
}

export type AddComplementaryWorkerParams = {
  workOrderId: number
  workerId: number
}

export type ChangeWorkOrderWorkerParams = {
  workOrderId: number
  currentWorkerId: number
  newWorkerId: number
}

export type RemoveComplementaryWorkerParams = {
  workOrderId: number
  workerId: number
}

export type WorkOrderProductProvider = "movistar" | "orange"

export type WorkOrderAvailableProductsParams = {
  workOrderId: number
  provider: WorkOrderProductProvider
}

export type AddSpecificWorkOrderProductParams = WorkOrderAvailableProductsParams & {
  telecommunicationItemId: number
}

export type UpdateGenericWorkOrderProductParams = WorkOrderAvailableProductsParams & {
  telecommunicationGenericItemId: number
  quantity: number
}

export type MaterialCorrectionRequest = {
  specificItems: Array<{ telecommunicationItemId: number }>
  genericItems: Array<{
    telecommunicationGenericItemId: number
    quantity: number
    identifierId?: number | null
  }>
}

export type MaterialCorrectionParams = {
  workOrderId: number
  body: MaterialCorrectionRequest
}

export type UpdateMainTaskParams = {
  workOrderId: number
  body: MainTaskUpdateRequest
}

export type AddComplementTaskParams = {
  workOrderId: number
  body: AddComplementTaskRequest
}

export const webWorkOrderApi = createApi({
  reducerPath: "webWorkOrderApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["WorkOrderDetail"],

  endpoints: (builder) => ({
    getWorkOrderGeneralInformation: builder.query<WorkOrderGeneralInformation, number>({
      query: (workOrderId) => ({
        url: `/web/inventory/work-orders/${workOrderId}/general`,
        method: "GET",
      }),
      providesTags: (_result, _error, workOrderId) => [{ type: "WorkOrderDetail", id: workOrderId }],
    }),
    getComplementTasks: builder.query<ComplementTask[], number>({
      query: (parentTaskId) => ({
        url: `/web/inventory/task-types/${parentTaskId}/complements`,
        method: "GET",
      }),
    }),
    getParentTasks: builder.query<ParentTask[], number>({
      query: (providerId) => ({
        url: "/web/inventory/task-types/parents",
        method: "GET",
        params: { providerId },
      }),
    }),
    updateMainTask: builder.mutation<void, UpdateMainTaskParams>({
      query: ({ workOrderId, body }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/task`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { workOrderId }) => [{ type: "WorkOrderDetail", id: workOrderId }],
    }),
    addComplementTask: builder.mutation<void, AddComplementTaskParams>({
      query: ({ workOrderId, body }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/task/complement`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { workOrderId }) => [{ type: "WorkOrderDetail", id: workOrderId }],
    }),
    updateWorkOrderGeneralInformation: builder.mutation<void, UpdateWorkOrderGeneralInformationParams>({
      query: ({ workOrderId, body }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/general`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { workOrderId }) => [{ type: "WorkOrderDetail", id: workOrderId }],
    }),
    addComplementaryWorker: builder.mutation<void, AddComplementaryWorkerParams>({
      query: ({ workOrderId, workerId }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/workers/complementary`,
        method: "POST",
        body: { workerId },
      }),
      invalidatesTags: ["WorkOrderDetail"],
    }),
    changeWorkOrderWorker: builder.mutation<void, ChangeWorkOrderWorkerParams>({
      query: ({ workOrderId, currentWorkerId, newWorkerId }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/workers/${currentWorkerId}`,
        method: "PATCH",
        body: { newWorkerId },
      }),
      invalidatesTags: ["WorkOrderDetail"],
    }),
    removeComplementaryWorker: builder.mutation<void, RemoveComplementaryWorkerParams>({
      query: ({ workOrderId, workerId }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/workers/${workerId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["WorkOrderDetail"],
    }),
    addTelecommunicationItem: builder.mutation<
      void,
      AddTelecommunicationItemParams
    >({
      query: ({ workOrderId, workerId, uniqueCode }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/items`,
        method: "POST",
        params: {
          workerId,
          uniqueCode,
        },
      }),

      invalidatesTags: ["WorkOrderDetail"],
    }),
    getAvailableWorkOrderProducts: builder.query<
      WorkOrderAvailableProductsResponse,
      WorkOrderAvailableProductsParams
    >({
      query: ({ workOrderId }) => ({
        url: `/mobile/inventory/worker-order/${workOrderId}/available-products`,
        method: "GET",
      }),
    }),
    addSpecificWorkOrderProduct: builder.mutation<
      void,
      AddSpecificWorkOrderProductParams
    >({
      query: ({ workOrderId, provider, telecommunicationItemId }) => ({
        url: `/mobile/inventory/${provider}/worker-order/${workOrderId}/specific-items`,
        method: "POST",
        body: { telecommunicationItemId },
      }),
      invalidatesTags: ["WorkOrderDetail"],
    }),
    updateGenericWorkOrderProduct: builder.mutation<
      void,
      UpdateGenericWorkOrderProductParams
    >({
      query: ({ workOrderId, provider, telecommunicationGenericItemId, quantity }) => ({
        url: `/mobile/inventory/${provider}/worker-order/${workOrderId}/generic-items/${telecommunicationGenericItemId}`,
        method: "PATCH",
        body: { quantity },
      }),
      invalidatesTags: ["WorkOrderDetail"],
    }),
    correctWorkOrderMaterials: builder.mutation<void, MaterialCorrectionParams>({
      query: ({ workOrderId, body }) => ({
        url: `/web/inventory/work-orders/${workOrderId}/material-corrections`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { workOrderId }) => [{ type: "WorkOrderDetail", id: workOrderId }],
    }),
  }),
})

export const {
  useGetWorkOrderGeneralInformationQuery,
  useGetComplementTasksQuery,
  useGetParentTasksQuery,
  useUpdateMainTaskMutation,
  useAddComplementTaskMutation,
  useUpdateWorkOrderGeneralInformationMutation,
  useAddComplementaryWorkerMutation,
  useChangeWorkOrderWorkerMutation,
  useRemoveComplementaryWorkerMutation,
  useAddTelecommunicationItemMutation,
  useGetAvailableWorkOrderProductsQuery,
  useAddSpecificWorkOrderProductMutation,
  useUpdateGenericWorkOrderProductMutation,
  useCorrectWorkOrderMaterialsMutation,
} = webWorkOrderApi
