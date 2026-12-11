export type WorkerProductivityMode = "EMPLOYEE" | "COMPANY"

export interface WorkerProductivityTask {
  position: number
  taskTypeId: number
  taskName: string
  tasks: number
  points: number
  amount: number
  tasksPercentage: number
  amountPercentage: number
}

export interface WorkerProductivityResponse {
  workerId: number
  providerId: number
  mode: WorkerProductivityMode
  totalOrders: number
  totalTasks: number
  totalPoints: number
  totalAmount: number
  tasks: WorkerProductivityTask[]
}
