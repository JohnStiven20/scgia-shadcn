import { useEffect, useMemo, useState } from "react"

import { useGetTaskTypesTableQuery } from "@/features/inventory/api/taskTypesApi"

export const TASK_TYPES_PAGE_SIZE_OPTIONS = [10, 20, 50]
const TASK_TYPES_STORAGE_KEY = "scgia:inventory:task-types:table"

export type TaskTypesFilters = { name: string; providerId: number | null }
type StoredTaskTypesState = TaskTypesFilters & { page: number; pageSize: number }

const defaultFilters: TaskTypesFilters = { name: "", providerId: null }

function readStoredState(): StoredTaskTypesState | null {
  if (typeof window === "undefined") return null
  try {
    const stored = window.localStorage.getItem(TASK_TYPES_STORAGE_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored) as Partial<StoredTaskTypesState>
    return {
      ...defaultFilters,
      ...parsed,
      page: Number.isInteger(parsed.page) && (parsed.page ?? 0) >= 0 ? parsed.page! : 0,
      pageSize: TASK_TYPES_PAGE_SIZE_OPTIONS.includes(parsed.pageSize ?? 0)
        ? parsed.pageSize!
        : TASK_TYPES_PAGE_SIZE_OPTIONS[0],
    }
  } catch {
    return null
  }
}

function persistState(state: StoredTaskTypesState) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(TASK_TYPES_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // El almacenamiento local puede estar bloqueado por el navegador.
  }
}

export function useTaskTypesPage() {
  const [storedState] = useState(readStoredState)
  const [filters, setFilters] = useState<TaskTypesFilters>(storedState ? {
    name: storedState.name,
    providerId: storedState.providerId,
  } : defaultFilters)
  const [page, setPageState] = useState(storedState?.page ?? 0)
  const [pageSize, setPageSizeState] = useState(storedState?.pageSize ?? TASK_TYPES_PAGE_SIZE_OPTIONS[0])

  const request = useMemo(() => ({
    providerId: filters.providerId ?? undefined,
    name: filters.name.trim() || undefined,
    page,
    size: pageSize,
    sort: "name,asc",
  }), [filters.name, filters.providerId, page, pageSize])

  const query = useGetTaskTypesTableQuery(request, { refetchOnMountOrArgChange: true })

  useEffect(() => {
    const totalPages = query.data?.totalPages ?? 1
    // The backend can reduce the page count after applying a filter.
    if (page >= totalPages && totalPages > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPageState(Math.max(0, totalPages - 1))
    }
  }, [page, query.data?.totalPages])

  function applyFilters(nextFilters: TaskTypesFilters) {
    setFilters(nextFilters)
    setPageState(0)
    persistState({ ...nextFilters, page: 0, pageSize })
  }

  function resetFilters() {
    setFilters(defaultFilters)
    setPageState(0)
    persistState({ ...defaultFilters, page: 0, pageSize })
  }

  function setPage(nextPage: number) {
    setPageState(nextPage)
    persistState({ ...filters, page: nextPage, pageSize })
  }

  function setPageSize(nextPageSize: number) {
    setPageSizeState(nextPageSize)
    setPageState(0)
    persistState({ ...filters, page: 0, pageSize: nextPageSize })
  }

  return {
    filters,
    applyFilters,
    resetFilters,
    page,
    pageSize,
    setPage,
    setPageSize,
    rows: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    totalPages: Math.max(1, query.data?.totalPages ?? 1),
    totalElements: query.data?.totalElements ?? 0,
  }
}
