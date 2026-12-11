export interface ParentTask {
  id: number
  name: string
  points: number
  price: number
}

export interface MainTaskUpdateRequest {
  taskId: number
}

export interface AddComplementTaskRequest {
  complementTaskId: number
}

export interface ComplementTask {
  id: number
  name: string
  points: number
  price: number
}
