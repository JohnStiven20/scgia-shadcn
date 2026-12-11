import { AlertTriangle, Box, ListChecks, UsersRound } from "lucide-react"
import { useState } from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { WorkOrderDetailHeader } from "../components/WorkOrderDetailHeader"
import { WorkOrderInformation } from "../components/WorkOrderInformation"
import { WorkOrderGeneralEditDialog } from "../components/WorkOrderGeneralEditDialog"
import { WorkOrderIncidents } from "../components/WorkOrderIncidents"
import { WorkOrderProducts } from "../components/WorkOrderProducts"
import { TaskSection } from "../components/TaskSection"
import { WorkOrderWorkersPanel } from "../components/WorkOrderWorkersPanel"
import { useWorkOrderDetail } from "../hooks/useWorkOrderDetail"

export function WorkOrderDetailPage() {
  const {
    navigate,
    provider,
    workOrder,
    workOrderId,
    title,
    detailQuery,
    generalQuery,
  } = useWorkOrderDetail()
  const [currentWorkOrder, setCurrentWorkOrder] = useState(workOrder)
  const [isGeneralEditOpen, setIsGeneralEditOpen] = useState(false)

  const tasks = currentWorkOrder?.tasks ?? []
  const productProvider = (generalQuery.data?.provider?.name ?? provider?.name ?? "movistar").toLocaleLowerCase().includes("orange") ? "orange" as const : "movistar" as const
  const workerCount = currentWorkOrder?.complementaryWorker ? 2 : currentWorkOrder?.workerId ? 1 : 0
  const isGeneralNotFound = typeof generalQuery.error === "object" && generalQuery.error !== null && "status" in generalQuery.error && generalQuery.error.status === 404

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-4" aria-label="Detalle de orden de trabajo">
      <WorkOrderDetailHeader
        workOrder={currentWorkOrder}
        providerName={provider?.name}
        title={generalQuery.data?.externalOrderNumber ?? title}
        status={generalQuery.data?.status}
        reviewStatus={generalQuery.data?.reviewStatus ?? currentWorkOrder?.reviewStatus}
        onBack={() => navigate(-1)}
      />
      {generalQuery.isLoading ? (
        <Card><CardContent className="h-40 animate-pulse p-4" aria-label="Cargando información general" /></Card>
      ) : generalQuery.isError ? (
        <Card role="alert"><CardContent className="p-4 text-sm text-destructive">{isGeneralNotFound ? "Orden de trabajo no encontrada" : "No se pudo cargar la información general de la orden."}</CardContent></Card>
      ) : (
        <WorkOrderInformation information={generalQuery.data} onEdit={() => setIsGeneralEditOpen(true)} />
      )}

      {detailQuery.isError ? (
        <Card>
          <CardContent className="p-4 text-sm text-destructive">No se pudo cargar el detalle de esta orden.</CardContent>
        </Card>
      ) : null}

      <Tabs defaultValue="tasks" className="min-w-0 gap-3">
        <TabsList className="grid h-11 w-full grid-cols-4 rounded-lg bg-muted/60 p-1">
          <TabsTrigger value="tasks" className="gap-2 text-sm">
            <ListChecks className="size-4" /> <span className="hidden sm:inline">Tareas</span> ({tasks.length})
          </TabsTrigger>
          <TabsTrigger value="workers" className="gap-2 text-sm">
            <UsersRound className="size-4" /> <span className="hidden sm:inline">Trabajadores</span> ({workerCount})
          </TabsTrigger>
          <TabsTrigger value="products" className="gap-2 text-sm">
            <Box className="size-4" /> <span className="hidden sm:inline">Productos</span> ({detailQuery.data?.specificItems.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="incidents" className="gap-2 text-sm">
            <AlertTriangle className="size-4" /> <span className="hidden sm:inline">Incidencias</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks">
          <TaskSection
            workOrderId={workOrderId}
            providerId={generalQuery.data?.provider?.id}
            tasks={tasks}
            onTasksChange={(nextTasks) => setCurrentWorkOrder((current) => current ? { ...current, tasks: nextTasks } : current)}
          />
        </TabsContent>
        <TabsContent value="workers">
          <WorkOrderWorkersPanel workOrderId={workOrderId} workOrder={currentWorkOrder} onWorkOrderChange={setCurrentWorkOrder} />
        </TabsContent>
        <TabsContent value="products">
          <Card><CardContent className="p-4">
            <WorkOrderProducts
              workOrderId={workOrderId}
              provider={productProvider}
              products={detailQuery.data?.specificItems ?? []}
              isLoading={detailQuery.isLoading}
              onProductAdded={() => void detailQuery.refetch()}
            />
          </CardContent></Card>
        </TabsContent>
        <TabsContent value="incidents">
          <Card><CardContent className="p-4">
            <WorkOrderIncidents incidents={detailQuery.data?.incidents ?? []} isLoading={detailQuery.isLoading} />
          </CardContent></Card>
        </TabsContent>
      </Tabs>
      <WorkOrderGeneralEditDialog
        open={isGeneralEditOpen}
        onOpenChange={setIsGeneralEditOpen}
        workOrderId={workOrderId}
        workOrder={generalQuery.data}
        onSaved={async () => { await generalQuery.refetch() }}
      />
    </section>
  )
}
