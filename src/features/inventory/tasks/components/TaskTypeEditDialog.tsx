import { useEffect, useState, type FormEvent } from "react"

import { useNotifications } from "@/components/notifications/NotificationsProvider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useUpdateTaskTypeMutation, type UpdateTaskTypeRequest } from "@/features/inventory/api/taskTypesApi"
import type { TaskTypeTableResponse } from "@/features/interface/inventory/task-types/TaskTypeTableResponse"
import type { ProviderInventory } from "@/features/interface/provider/base/provider.interface"

type TaskTypeEditDialogProps = {
  task: TaskTypeTableResponse
  providers: ProviderInventory[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: (values: UpdateTaskTypeRequest) => void
}

type FormValues = {
  name: string
  providerId: string
  active: string
  employeePoints: string
  employeePrice: string
  companyPoints: string
  companyPrice: string
}

function getInitialValues(task: TaskTypeTableResponse): FormValues {
  return {
    name: task.name,
    providerId: task.provider ? String(task.provider.id) : "",
    active: String(task.active),
    employeePoints: String(task.employeePoints),
    employeePrice: String(task.employeePrice),
    companyPoints: String(task.companyPoints),
    companyPrice: String(task.companyPrice),
  }
}

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: unknown }).data
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message
      if (typeof message === "string") return message
    }
  }
  return "No se pudo actualizar la tarea."
}

export function TaskTypeEditDialog({ task, providers, open, onOpenChange, onSaved }: TaskTypeEditDialogProps) {
  const [values, setValues] = useState(() => getInitialValues(task))
  const [updateTaskType, updateState] = useUpdateTaskTypeMutation()
  const notifications = useNotifications()

  // Reset the form when another task is selected or the dialog opens.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setValues(getInitialValues(task)), [task, open])

  function setValue(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body: UpdateTaskTypeRequest = {
      name: values.name.trim(),
      providerId: Number(values.providerId),
      active: values.active === "true",
      employeePoints: Number(values.employeePoints),
      employeePrice: Number(values.employeePrice),
      companyPoints: Number(values.companyPoints),
      companyPrice: Number(values.companyPrice),
    }

    try {
      await updateTaskType({ taskId: task.id, body }).unwrap()
      onSaved(body)
      notifications.success("Tarea actualizada correctamente.")
      onOpenChange(false)
    } catch (error) {
      notifications.error(getErrorMessage(error))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar tarea</DialogTitle>
          <DialogDescription>Actualiza la información general de la tarea.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="task-edit-name">Nombre</FieldLabel>
            <Input id="task-edit-name" value={values.name} onChange={(event) => setValue("name", event.target.value)} required maxLength={150} />
          </Field>
          <Field>
            <FieldLabel htmlFor="task-edit-provider">Proveedor</FieldLabel>
            <Select value={values.providerId} onValueChange={(value) => value && setValue("providerId", value)}>
              <SelectTrigger id="task-edit-provider"><SelectValue>{providers.find((provider) => String(provider.id) === values.providerId)?.name ?? "Selecciona proveedor"}</SelectValue></SelectTrigger>
              <SelectContent>{providers.filter((provider) => provider.active).map((provider) => <SelectItem key={provider.id} value={String(provider.id)}>{provider.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="task-edit-active">Estado</FieldLabel>
            <Select value={values.active} onValueChange={(value) => value && setValue("active", value)}>
              <SelectTrigger id="task-edit-active"><SelectValue>{values.active === "true" ? "Activa" : "Inactiva"}</SelectValue></SelectTrigger>
              <SelectContent><SelectItem value="true">Activa</SelectItem><SelectItem value="false">Inactiva</SelectItem></SelectContent>
            </Select>
          </Field>
          <Field><FieldLabel htmlFor="task-edit-employee-points">Puntos empleado</FieldLabel><Input id="task-edit-employee-points" type="number" min="0" step="0.01" value={values.employeePoints} onChange={(event) => setValue("employeePoints", event.target.value)} required /></Field>
          <Field><FieldLabel htmlFor="task-edit-employee-price">Precio empleado</FieldLabel><Input id="task-edit-employee-price" type="number" min="0" step="0.01" value={values.employeePrice} onChange={(event) => setValue("employeePrice", event.target.value)} required /></Field>
          <Field><FieldLabel htmlFor="task-edit-company-points">Puntos empresa</FieldLabel><Input id="task-edit-company-points" type="number" min="0" step="0.01" value={values.companyPoints} onChange={(event) => setValue("companyPoints", event.target.value)} required /></Field>
          <Field><FieldLabel htmlFor="task-edit-company-price">Precio empresa</FieldLabel><Input id="task-edit-company-price" type="number" min="0" step="0.01" value={values.companyPrice} onChange={(event) => setValue("companyPrice", event.target.value)} required /></Field>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={updateState.isLoading}>Cancelar</Button>
            <Button type="submit" disabled={updateState.isLoading || !values.providerId}>{updateState.isLoading ? "Guardando…" : "Guardar cambios"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
