export interface RelatedTaskSummary {
  id: number
  name: string
  provider: {
    id: number
    name: string
  } | null
}

export interface TaskTypeRelationshipsResponse {
  taskId: number
  taskName: string
  relationshipType: "PARENT" | "COMPLEMENTARY"
  parents: RelatedTaskSummary[]
  complements: RelatedTaskSummary[]
}
