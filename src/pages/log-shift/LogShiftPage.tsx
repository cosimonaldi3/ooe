import { useState, useEffect, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { format } from "date-fns"
import { Save, Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useActiveMachines } from "@/hooks/useMachines"
import { useShifts } from "@/hooks/useShifts"
import {
  useShiftLog,
  useShiftLogById,
  useDowntimeEntries,
  useProductionEntries,
  useSaveShiftLog,
} from "@/hooks/useShiftLog"
import { useCapacitiesForMachine } from "@/hooks/useCapacity"
import { usePartNumbers } from "@/hooks/usePartNumbers"
import { DowntimeSection, type DowntimeRow } from "./DowntimeSection"
import { ProductionSection, type ProductionRow } from "./ProductionSection"
import { TimeSummaryPanel } from "./TimeSummaryPanel"
import type { DowntimeCategory } from "@/types/database"

export function LogShiftPage() {
  const { machineId: paramMachineId, shiftLogId } = useParams<{
    machineId: string
    shiftLogId?: string
  }>()
  const navigate = useNavigate()
  const isEditMode = !!shiftLogId

  // Selections
  const [shiftId, setShiftId] = useState<number | null>(null)
  const [logDate, setLogDate] = useState<Date>(new Date())
  const [notes, setNotes] = useState("")

  // Local state for entries
  const [downtimeRows, setDowntimeRows] = useState<DowntimeRow[]>([])
  const [productionRows, setProductionRows] = useState<ProductionRow[]>([])

  // Track whether we've seeded the form from existing data
  const [seeded, setSeeded] = useState(false)

  // Data
  const { data: machines } = useActiveMachines()
  const { data: shifts } = useShifts()
  const { data: allPartNumbers } = usePartNumbers()

  const machineId = paramMachineId ?? ""
  const machine = machines?.find((m) => m.id === machineId)

  // When editing, load the existing shift log by ID
  const { data: editLog, isLoading: loadingEditLog } = useShiftLogById(
    isEditMode ? shiftLogId : undefined
  )

  // Seed shift/date from the existing log when editing
  useEffect(() => {
    if (isEditMode && editLog && !seeded) {
      setShiftId(editLog.shift_id)
      setLogDate(new Date(editLog.log_date + "T00:00:00"))
      setNotes(editLog.notes ?? "")
      setSeeded(true)
    }
  }, [editLog, isEditMode, seeded])

  // Reset seeded flag when switching between logs
  useEffect(() => {
    setSeeded(false)
  }, [shiftLogId])

  const logDateStr = logDate ? format(logDate, "yyyy-MM-dd") : undefined

  // For new mode, check if a log already exists for the selected combination
  const { data: existingLog, isLoading: loadingLog } = useShiftLog(
    !isEditMode ? machineId || undefined : undefined,
    !isEditMode ? (shiftId ?? undefined) : undefined,
    !isEditMode ? logDateStr : undefined
  )

  // The effective shift log ID (either from edit route or matched existing)
  const effectiveLogId = isEditMode ? shiftLogId : existingLog?.id

  const { data: existingDowntime } = useDowntimeEntries(effectiveLogId)
  const { data: existingProduction } = useProductionEntries(effectiveLogId)
  const { data: capacities } = useCapacitiesForMachine(machineId || undefined)

  const saveMutation = useSaveShiftLog()

  // Populate form when existing data loads (for new mode)
  useEffect(() => {
    if (!isEditMode && existingLog) {
      setNotes(existingLog.notes ?? "")
    } else if (!isEditMode && !existingLog) {
      setNotes("")
    }
  }, [existingLog, isEditMode])

  useEffect(() => {
    if (existingDowntime) {
      setDowntimeRows(
        existingDowntime.map((e) => ({
          id: e.id,
          category: e.category,
          minutes: e.minutes,
          notes: e.notes ?? "",
        }))
      )
    } else {
      setDowntimeRows([])
    }
  }, [existingDowntime])

  useEffect(() => {
    if (existingProduction) {
      setProductionRows(
        existingProduction.map((e) => ({
          id: e.id,
          part_number_id: e.part_number_id,
          qty_produced: e.qty_produced,
          qty_rejected: e.qty_rejected,
        }))
      )
    } else {
      setProductionRows([])
    }
  }, [existingProduction])

  const handleSave = useCallback(async () => {
    if (!machineId || shiftId == null || !logDateStr) return

    await saveMutation.mutateAsync({
      machineId,
      shiftId,
      logDate: logDateStr,
      notes,
      existingShiftLogId: effectiveLogId,
      downtimeEntries: downtimeRows
        .filter((e) => e.category && e.minutes > 0)
        .map((e) => ({
          category: e.category as DowntimeCategory,
          minutes: e.minutes,
          notes: e.notes || null,
        })),
      productionEntries: productionRows
        .filter((e) => e.part_number_id && e.qty_produced > 0)
        .map((e) => ({
          part_number_id: e.part_number_id,
          qty_produced: e.qty_produced,
          qty_rejected: e.qty_rejected,
        })),
    })
  }, [
    machineId,
    shiftId,
    logDateStr,
    notes,
    effectiveLogId,
    downtimeRows,
    productionRows,
    saveMutation,
  ])

  const selectedShift = shifts?.find((s) => s.id === shiftId)
  const shiftMinutes = selectedShift?.duration_minutes ?? 480

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-start gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/log/machine/${machineId}`)}
          className="mt-0.5"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditMode ? "Edit Shift Log" : "Log New Shift"}
          </h1>
          <p className="text-muted-foreground">
            {machine ? `${machine.code} — ${machine.name}` : ""}
            {isEditMode
              ? " · Editing existing entry"
              : " · Record downtime and production data"}
          </p>
        </div>
      </div>

      {/* Selection row */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Shift Selection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1">
              <Label>Shift</Label>
              <Select
                value={shiftId != null ? String(shiftId) : undefined}
                onValueChange={(v) => setShiftId(Number(v))}
                disabled={isEditMode}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {(shifts ?? []).map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.name} ({s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Date</Label>
              <DatePicker
                date={logDate}
                onDateChange={(d) => d && setLogDate(d)}
                disabled={isEditMode}
              />
            </div>

            {(loadingLog || loadingEditLog) && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading...
              </div>
            )}

            {!isEditMode && existingLog && (
              <div className="text-sm text-green-600 font-medium">
                Existing log found — editing
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Only show rest if shift is selected */}
      {shiftId != null && (
        <>
          {/* Downtime entries */}
          <Card>
            <CardContent className="pt-6">
              <DowntimeSection entries={downtimeRows} onChange={setDowntimeRows} />
            </CardContent>
          </Card>

          {/* Production entries */}
          <Card>
            <CardContent className="pt-6">
              <ProductionSection
                entries={productionRows}
                onChange={setProductionRows}
                availablePartNumbers={capacities ?? []}
                allPartNumbers={allPartNumbers ?? []}
              />
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardContent className="pt-6">
              <Label>Notes</Label>
              <Textarea
                placeholder="Any additional notes for this shift..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1"
              />
            </CardContent>
          </Card>

          <Separator />

          {/* Time summary */}
          <TimeSummaryPanel
            shiftMinutes={shiftMinutes}
            downtimeEntries={downtimeRows}
            productionEntries={productionRows}
            capacities={(capacities ?? []).map((c) => ({
              id: c.id,
              machine_id: c.machine_id,
              part_number_id: c.part_number_id,
              target_qty_per_8h: c.target_qty_per_8h,
              cycle_time_sec: c.cycle_time_sec,
              valid_from: c.valid_from,
            }))}
          />

          {/* Save */}
          <div className="flex items-center gap-4">
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="w-full sm:w-auto"
              size="lg"
            >
              {saveMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saveMutation.isPending ? "Saving..." : "Save Shift Log"}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate(`/log/machine/${machineId}`)}
            >
              Cancel
            </Button>
          </div>

          {saveMutation.isSuccess && (
            <p className="text-sm text-green-600">Shift log saved successfully!</p>
          )}
          {saveMutation.isError && (
            <p className="text-sm text-red-600">
              Error saving: {(saveMutation.error as Error).message}
            </p>
          )}
        </>
      )}
    </div>
  )
}
