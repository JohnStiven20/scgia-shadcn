import { createApi } from "@reduxjs/toolkit/query/react"

import { baseQueryWithAuth } from "@/api/rtkBaseQuery"
import type { PageResponse } from "@/types/api/page-response"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"
import type { TaskTypeRelationshipsResponse } from "@/features/interface/inventory/task-types/TaskTypeRelationshipsResponse"
import type { AvailableParentTask } from "@/features/interface/inventory/task-types/AvailableParentTask"

export type GetTaskTypesTableParams = {
  providerId?: number
  name?: string
  page: number
  size: number
  sort?: string
}

export type UpdateTaskTypeRequest = {
  name: string
  providerId: number
  active: boolean
  employeePoints: number
  employeePrice: number
  companyPoints: number
  companyPrice: number
}

export type CreateTaskTypeRequest = {
  name: string
  providerId: number
  employeePoints?: number
  employeePrice?: number
  companyPoints?: number
  companyPrice?: number
  active?: boolean
}

export const taskTypesApi = createApi({
  reducerPath: "taskTypesApi",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["TaskType"],
  endpoints: (builder) => ({
    getTaskTypesTable: builder.query<
      PageResponse<TaskTypeTableResponse>,
      GetTaskTypesTableParams
    >({
      query: ({ providerId, name, page, size, sort = "name,asc" }) => ({
        url: "/web/inventory/task-types/table",
        method: "GET",
        params: { providerId, name, page, size, sort },
      }),
      providesTags: (result) => [
        { type: "TaskType", id: "LIST" },
        ...(result?.content.map((task) => ({
          type: "TaskType" as const,
          id: task.id,
        })) ?? []),
      ],
    }),
    getTaskTypeRelationships: builder.query<TaskTypeRelationshipsResponse, number>({
      query: (taskId) => ({
        url: `/web/inventory/task-types/${taskId}/relationships`,
        method: "GET",
      }),
      providesTags: (_result, _error, taskId) => [
        { type: "TaskType", id: `RELATIONSHIPS-${taskId}` },
      ],
    }),
    getAvailableTaskTypesToAdd: builder.query<TaskTypeTableResponse[], number>({
      query: (providerId) => ({
        url: "/web/inventory/task-types/available-to-add",
        method: "GET",
        headers: {
          "X-Provider-Id": String(providerId),
        },
      }),
      providesTags: (result) => [
        { type: "TaskType", id: "AVAILABLE-TO-ADD" },
        ...(result?.map((task) => ({
          type: "TaskType" as const,
          id: task.id,
        })) ?? []),
      ],
    }),
    getAvailableParentsForTask: builder.query<
      AvailableParentTask[],
      { complementTaskId: number; providerId: number }
    >({
      query: ({ complementTaskId, providerId }) => ({
        url: `/web/inventory/task-types/${complementTaskId}/available-parents`,
        method: "GET",
        headers: {
          "X-Provider-Id": String(providerId),
        },
      }),
      providesTags: (_result, _error, { complementTaskId }) => [
        { type: "TaskType", id: `AVAILABLE-PARENTS-${complementTaskId}` },
      ],
    }),
    updateTaskType: builder.mutation<void, { taskId: number; body: UpdateTaskTypeRequest }>({
      query: ({ taskId, body }) => ({
        url: `/web/inventory/task-types/${taskId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { taskId }) => [
        { type: "TaskType", id: "LIST" },
        { type: "TaskType", id: `RELATIONSHIPS-${taskId}` },
      ],
    }),
    createTaskType: builder.mutation<TaskTypeTableResponse, CreateTaskTypeRequest>({
      query: (body) => ({
        url: "/web/inventory/task-types",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "TaskType", id: "LIST" }],
    }),
    deleteTaskTypeRelationship: builder.mutation<
      void,
      { parentTaskId: number; complementTaskId: number }
    >({
      query: ({ parentTaskId, complementTaskId }) => ({
        url: `/web/inventory/task-types/${parentTaskId}/relationships/${complementTaskId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { parentTaskId, complementTaskId }) => [
        { type: "TaskType", id: "LIST" },
        { type: "TaskType", id: `RELATIONSHIPS-${parentTaskId}` },
        { type: "TaskType", id: `RELATIONSHIPS-${complementTaskId}` },
      ],
    }),
  }),
})

export const {
  useGetTaskTypesTableQuery,
  useGetTaskTypeRelationshipsQuery,
  useGetAvailableTaskTypesToAddQuery,
  useGetAvailableParentsForTaskQuery,
  useUpdateTaskTypeMutation,
  useCreateTaskTypeMutation,
  useDeleteTaskTypeRelationshipMutation,
} = taskTypesApi
