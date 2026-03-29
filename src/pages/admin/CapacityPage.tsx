import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { useCapacities, useInsertCapacity } from "@/hooks/useCapacity"
import { useMachines } from "@/hooks/useMachines"
import { usePartNumbers } from "@/hooks/usePartNumbers"

const capacitySchema = z.object({
  machine_id: z.string().min(1, "Machine is required"),
  part_number_id: z.string().min(1, "Part number is required"),
  target_qty_per_8h: z.number().min(1, "Must be at least 1"),
  valid_from: z.date({ message: "Valid-from date is required" }),
})

type CapacityFormValues = z.infer<typeof capacitySchema>

export function CapacityPage() {
  const { data: capacities, isLoading } = useCapacities()
  const { data: machines } = useMachines()
  const { data: partNumbers } = usePartNumbers()
  const insertMutation = useInsertCapacity()

  const [sheetOpen, setSheetOpen] = useState(false)

  const form = useForm<CapacityFormValues>({
    resolver: zodResolver(capacitySchema),
    defaultValues: {
      machine_id: "",
      part_number_id: "",
      target_qty_per_8h: 0,
      valid_from: new Date(),
    },
  })

  const openNew = () => {
    form.reset({
      machine_id: "",
      part_number_id: "",
      target_qty_per_8h: 0,
      valid_from: new Date(),
    })
    setSheetOpen(true)
  }

  const onSubmit = async (values: CapacityFormValues) => {
    await insertMutation.mutateAsync({
      machine_id: values.machine_id,
      part_number_id: values.part_number_id,
      target_qty_per_8h: values.target_qty_per_8h,
      valid_from: format(values.valid_from, "yyyy-MM-dd"),
    })
    setSheetOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Capacity</h1>
          <p className="text-muted-foreground">Machine × Part Number capacity records</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Add Capacity
        </Button>
      </div>

      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium">Machine</th>
              <th className="px-4 py-3 text-left font-medium">Part Number</th>
              <th className="px-4 py-3 text-left font-medium">Target Qty / 8h</th>
              <th className="px-4 py-3 text-left font-medium">Cycle Time (sec)</th>
              <th className="px-4 py-3 text-left font-medium">Valid From</th>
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
            {capacities?.map((cap) => (
              <tr key={cap.id} className="border-b">
                <td className="px-4 py-3">
                  <span className="font-mono">{cap.machine_code}</span>{" "}
                  <span className="text-muted-foreground">{cap.machine_name}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono">{cap.part_number_code}</span>{" "}
                  <span className="text-muted-foreground">{cap.part_number_description}</span>
                </td>
                <td className="px-4 py-3 font-mono">{cap.target_qty_per_8h}</td>
                <td className="px-4 py-3 font-mono">{cap.cycle_time_sec?.toFixed(2)}</td>
                <td className="px-4 py-3">{cap.valid_from}</td>
              </tr>
            ))}
            {!isLoading && capacities?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No capacity records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Add Capacity Record</SheetTitle>
            <SheetDescription>
              Define the target quantity per 8-hour shift for a machine + part number combination.
              Cycle time is calculated automatically by the database.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label>Machine</Label>
              <Controller
                control={form.control}
                name="machine_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select machine" />
                    </SelectTrigger>
                    <SelectContent>
                      {(machines ?? []).map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.code} — {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.machine_id && (
                <p className="text-xs text-destructive">{form.formState.errors.machine_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Part Number</Label>
              <Controller
                control={form.control}
                name="part_number_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select part number" />
                    </SelectTrigger>
                    <SelectContent>
                      {(partNumbers ?? []).map((pn) => (
                        <SelectItem key={pn.id} value={pn.id}>
                          {pn.code} — {pn.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.part_number_id && (
                <p className="text-xs text-destructive">{form.formState.errors.part_number_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="target_qty_per_8h">Target Qty / 8h</Label>
              <Input
                id="target_qty_per_8h"
                type="number"
                {...form.register("target_qty_per_8h", { valueAsNumber: true })}
              />
              {form.formState.errors.target_qty_per_8h && (
                <p className="text-xs text-destructive">{form.formState.errors.target_qty_per_8h.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Valid From</Label>
              <Controller
                control={form.control}
                name="valid_from"
                render={({ field }) => (
                  <DatePicker
                    date={field.value}
                    onDateChange={(d) => field.onChange(d)}
                    className="w-full"
                  />
                )}
              />
              {form.formState.errors.valid_from && (
                <p className="text-xs text-destructive">{form.formState.errors.valid_from.message}</p>
              )}
            </div>

            <Button type="submit" disabled={insertMutation.isPending} className="w-full">
              {insertMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
