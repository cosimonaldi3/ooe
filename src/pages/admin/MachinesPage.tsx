import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { useMachines, useUpsertMachine, useToggleMachineActive } from "@/hooks/useMachines"
import type { Machine } from "@/types/database"

const machineSchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z.string().min(1, "Code is required"),
  location: z.string().min(1, "Location is required"),
  active: z.boolean(),
})

type MachineFormValues = z.infer<typeof machineSchema>

export function MachinesPage() {
  const { data: machines, isLoading } = useMachines()
  const upsertMutation = useUpsertMachine()
  const toggleMutation = useToggleMachineActive()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null)

  const form = useForm<MachineFormValues>({
    resolver: zodResolver(machineSchema),
    defaultValues: { name: "", code: "", location: "", active: true },
  })

  const openNew = () => {
    setEditingMachine(null)
    form.reset({ name: "", code: "", location: "", active: true })
    setSheetOpen(true)
  }

  const openEdit = (machine: Machine) => {
    setEditingMachine(machine)
    form.reset({
      name: machine.name,
      code: machine.code,
      location: machine.location ?? "",
      active: machine.active,
    })
    setSheetOpen(true)
  }

  const onSubmit = async (values: MachineFormValues) => {
    await upsertMutation.mutateAsync({
      ...(editingMachine ? { id: editingMachine.id } : {}),
      ...values,
    })
    setSheetOpen(false)
  }

  const handleToggle = async (machine: Machine) => {
    await toggleMutation.mutateAsync({ id: machine.id, active: !machine.active })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Machines</h1>
          <p className="text-muted-foreground">Manage production machines</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Add Machine
        </Button>
      </div>

      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Code</th>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Location</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  Loading...
                </td>
              </tr>
            )}
            {machines?.map((machine) => (
              <tr key={machine.id} className="border-b">
                <td className="px-4 py-3 font-mono">{machine.code}</td>
                <td className="px-4 py-3">{machine.name}</td>
                <td className="px-4 py-3">{machine.location}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={machine.active}
                      onCheckedChange={() => handleToggle(machine)}
                    />
                    <Badge variant={machine.active ? "default" : "secondary"}>
                      {machine.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(machine)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {!isLoading && machines?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No machines found. Add one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editingMachine ? "Edit Machine" : "Add Machine"}</SheetTitle>
            <SheetDescription>
              {editingMachine ? "Update machine details." : "Add a new machine to the system."}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" {...form.register("code")} />
              {form.formState.errors.code && (
                <p className="text-xs text-destructive">{form.formState.errors.code.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" {...form.register("location")} />
              {form.formState.errors.location && (
                <p className="text-xs text-destructive">{form.formState.errors.location.message}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={form.watch("active")}
                onCheckedChange={(checked) => form.setValue("active", checked)}
              />
              <Label>Active</Label>
            </div>
            <Button type="submit" disabled={upsertMutation.isPending} className="w-full">
              {upsertMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
