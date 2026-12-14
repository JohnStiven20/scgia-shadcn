import { useState, type FormEvent } from "react"

import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCreateTaskTypeMutation, type CreateTaskTypeRequest } from "@/features/inventory/api/taskTypesApi"
import type { ProviderInventory } from "@/features/interface/provider/base/provider.interface"

type TaskTypeCreateDialogProps = {
  providers: ProviderInventory[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

type FormValues = {
  name: string
  providerId: string
  employeePoints: string
  employeePrice: string
  companyPoints: string
  companyPrice: string
}

const initialValues: FormValues = {
  name: "",
  providerId: "",
  employeePoints: "0",
  employeePrice: "0",
  companyPoints: "0",
  companyPrice: "0",
}

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: unknown }).data
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message
      if (typeof message === "string") return message
    }
  }
  return "No se pudo crear la tarea."
}

export function TaskTypeCreateDialog({ providers, open, onOpenChange }: TaskTypeCreateDialogProps) {
  const [values, setValues] = useState(initialValues)
  const [createTaskType, createState] = useCreateTaskTypeMutation()
  const notifications = useNotifications()

  function setValue(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setValues(initialValues)
    onOpenChange(nextOpen)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body: CreateTaskTypeRequest = {
      name: values.name.trim(),
      providerId: Number(values.providerId),
      employeePoints: Number(values.employeePoints),
      employeePrice: Number(values.employeePrice),
      companyPoints: Number(values.companyPoints),
      companyPrice: Number(values.companyPrice),
      active: true,
    }

    try {
      await createTaskType(body).unwrap()
      notifications.success("Tarea creada correctamente.")
      handleOpenChange(false)
    } catch (error) {
      notifications.error(getErrorMessage(error))
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nueva tarea</DialogTitle>
          <DialogDescription>La tarea se creará activa y sin relaciones.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="task-create-name">Nombre</FieldLabel>
            <Input id="task-create-name" value={values.name} maxLength={150} required placeholder="Nombre de la tarea" onChange={(event) => setValue("name", event.target.value)} />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="task-create-provider">Proveedor</FieldLabel>
            <Select value={values.providerId} onValueChange={(value) => value && setValue("providerId", value)}>
              <SelectTrigger id="task-create-provider"><SelectValue>{providers.find((provider) => String(provider.id) === values.providerId)?.name ?? "Selecciona proveedor"}</SelectValue></SelectTrigger>
              <SelectContent>{providers.filter((provider) => provider.active).map((provider) => <SelectItem key={provider.id} value={String(provider.id)}>{provider.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field><FieldLabel htmlFor="task-create-employee-points">Puntos empleado</FieldLabel><Input id="task-create-employee-points" type="number" min="0" step="0.01" value={values.employeePoints} onChange={(event) => setValue("employeePoints", event.target.value)} /></Field>
          <Field><FieldLabel htmlFor="task-create-employee-price">Precio empleado</FieldLabel><Input id="task-create-employee-price" type="number" min="0" step="0.01" value={values.employeePrice} onChange={(event) => setValue("employeePrice", event.target.value)} /></Field>
          <Field><FieldLabel htmlFor="task-create-company-points">Puntos empresa</FieldLabel><Input id="task-create-company-points" type="number" min="0" step="0.01" value={values.companyPoints} onChange={(event) => setValue("companyPoints", event.target.value)} /></Field>
          <Field><FieldLabel htmlFor="task-create-company-price">Precio empresa</FieldLabel><Input id="task-create-company-price" type="number" min="0" step="0.01" value={values.companyPrice} onChange={(event) => setValue("companyPrice", event.target.value)} /></Field>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={createState.isLoading}>Cancelar</Button>
            <Button type="submit" disabled={createState.isLoading || !values.providerId || !values.name.trim()}>{createState.isLoading ? "Creando…" : "Crear tarea"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
