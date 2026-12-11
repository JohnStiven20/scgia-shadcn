import { useEffect, useMemo, useState } from "react"

import type { WorkOrderStatus } from "@/features/interface/work-orders/types"
import {
  useGetMovistarWorkOrdersQuery,
} from "../api/workOrderListApi"

export const MOVISTAR_WORK_ORDER_PAGE_SIZE_OPTIONS = [10, 20, 50]
const MOVISTAR_WORK_ORDER_FILTERS_STORAGE_KEY = "scgia:work-orders:movistar:filters"

export type WorkOrderListFilters = {
  search: string
  phone: string
  workerId: number | null
  taskTypeId: number | null
  status: WorkOrderStatus | "PENDING" | "CANCELLED" | "ALL"
  startDate: string
  endDate: string
}

function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function getDefaultWorkOrderFilters(): WorkOrderListFilters {
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - 30)

  return {
    search: "",
    phone: "",
    workerId: null,
    taskTypeId: null,
    status: "ALL",
    startDate: formatDate(start),
    endDate: formatDate(end),
  }
}

function readStoredFilters(providerId?: number): WorkOrderListFilters | null {
  if (typeof window === "undefined") return null

  try {
    const key = providerId == null
      ? MOVISTAR_WORK_ORDER_FILTERS_STORAGE_KEY
      : `${MOVISTAR_WORK_ORDER_FILTERS_STORAGE_KEY}:${providerId}`
    const stored = window.localStorage.getItem(key)
    if (!stored) return null

    return {
      ...getDefaultWorkOrderFilters(),
      ...JSON.parse(stored),
    }
  } catch {
    return null
  }
}

function storeFilters(filters: WorkOrderListFilters, providerId?: number) {
  if (typeof window === "undefined") return

  try {
    const key = providerId == null
      ? MOVISTAR_WORK_ORDER_FILTERS_STORAGE_KEY
      : `${MOVISTAR_WORK_ORDER_FILTERS_STORAGE_KEY}:${providerId}`
    window.localStorage.setItem(key, JSON.stringify(filters))
  } catch {
    // localStorage puede estar bloqueado por la configuración del navegador.
  }
}

export function useWorkOrderFilters(providerId?: number) {
  const [filters, setFilters] = useState(() => readStoredFilters(providerId) ?? getDefaultWorkOrderFilters())
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(MOVISTAR_WORK_ORDER_PAGE_SIZE_OPTIONS[0])

  useEffect(() => {
    if (providerId == null) return

    const storedFilters = readStoredFilters(providerId)
    if (storedFilters) {
      // La pantalla recibe el proveedor después del primer render en algunos flujos.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFilters(storedFilters)
      setPage(0)
    }
  }, [providerId])

  const request = useMemo(
    () => ({
      providerId: providerId ?? 0,
      startDate: filters.startDate,
      endDate: filters.endDate,
      externalOrderNumber: filters.search.trim() || undefined,
      workerId: filters.workerId ?? undefined,
      taskTypeId: filters.taskTypeId ?? undefined,
      page,
      size: pageSize,
    }),
    [filters.endDate, filters.search, filters.startDate, filters.taskTypeId, filters.workerId, page, pageSize, providerId]
  )

  const query = useGetMovistarWorkOrdersQuery(request, {
    skip: providerId == null,
    refetchOnMountOrArgChange: true,
  })

  function applyFilters(nextFilters: WorkOrderListFilters) {
    setFilters(nextFilters)
    storeFilters(nextFilters, providerId)
    setPage(0)
  }

  function resetFilters() {
    const defaults = getDefaultWorkOrderFilters()
    setFilters(defaults)
    storeFilters(defaults, providerId)
    setPage(0)
    return defaults
  }

  return {
    filters,
    applyFilters,
    resetFilters,
    setPage,
    setPageSize: (nextPageSize: number) => {
      setPageSize(nextPageSize)
      setPage(0)
    },
    query,
    rows: query.data?.content ?? [],
    page,
    pageSize,
    totalPages: Math.max(1, query.data?.totalPages ?? 1),
    totalElements: query.data?.totalElements ?? 0,
  }
}
