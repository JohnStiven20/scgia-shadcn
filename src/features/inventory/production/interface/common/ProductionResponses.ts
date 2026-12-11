export interface WorkerProductionResponse {
  id: number
  firstName: string
  surname: string
  employeeCode: string
}

export interface ProductionSummaryResponse {
  taskTypes: number
  totalOrders: number
  totalPoints: number
  totalAmount: number
}

export interface WorkOrderTaskProductionResponse {
  position: number
  taskTypeId: number
  taskName: string
  orders: number
  points: number
  amount: number
  ordersPercentage: number
  amountPercentage: number
}
