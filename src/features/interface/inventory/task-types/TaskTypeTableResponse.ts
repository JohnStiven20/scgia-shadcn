export type TaskRelationshipType = "PARENT" | "COMPLEMENTARY"

export interface TaskTypeTableResponse {
  id: number
  name: string
  provider: { id: number; name: string } | null
  employeePoints: number
  employeePrice: number
  companyPoints: number
  companyPrice: number
  complementaryCount: number
  relationshipType: TaskRelationshipType
  active: boolean
}
