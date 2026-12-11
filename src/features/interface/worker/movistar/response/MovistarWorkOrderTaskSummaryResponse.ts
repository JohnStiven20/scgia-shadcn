export interface MovistarWorkOrderTaskSummaryResponse {
  detailId: number
  taskTypeId: number
  taskName: string
  parentDetailId: number | null
  points: number
}
