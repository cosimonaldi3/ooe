import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { usePartNumbers, useUpsertPartNumber } from "@/hooks/usePartNumbers"
import type { PartNumber } from "@/types/database"

const partNumberSchema = z.object({
  code: z.string().min(1, "Code is required"),
  description: z.string().min(1, "Description is required"),
})

type PartNumberFormValues = z.infer<typeof partNumberSchema>

export function PartNumbersPage() {
  const { data: partNumbers, isLoading } = usePartNumbers()
  const upsertMutation = useUpsertPartNumber()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingPN, setEditingPN] = useState<PartNumber | null>(null)

  const form = useForm<PartNumberFormValues>({
    resolver: zodResolver(partNumberSchema),
    defaultValues: { code: "", description: "" },
  })

  const openNew = () => {
    setEditingPN(null)
    form.reset({ code: "", description: "" })
    setSheetOpen(true)
  }

  const openEdit = (pn: PartNumber) => {
    setEditingPN(pn)
    form.reset({ code: pn.code, description: pn.description })
    setSheetOpen(true)
  }

  const onSubmit = async (values: PartNumberFormValues) => {
    await upsertMutation.mutateAsync({
      ...(editingPN ? { id: editingPN.id } : {}),
      ...values,
    })
    setSheetOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Part Numbers</h1>
          <p className="text-muted-foreground">Manage part numbers in the system</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Add Part Number
        </Button>
      </div>

      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Code</th>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                  Loading...
                </td>
              </tr>
            )}
            {partNumbers?.map((pn) => (
              <tr key={pn.id} className="border-b">
                <td className="px-4 py-3 font-mono">{pn.code}</td>
                <td className="px-4 py-3">{pn.description}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(pn)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {!isLoading && partNumbers?.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                  No part numbers found. Add one to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editingPN ? "Edit Part Number" : "Add Part Number"}</SheetTitle>
            <SheetDescription>
              {editingPN ? "Update part number details." : "Add a new part number."}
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
              <Label htmlFor="description">Description</Label>
              <Input id="description" {...form.register("description")} />
              {form.formState.errors.description && (
                <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
              )}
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
