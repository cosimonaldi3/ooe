import { useParams, useNavigate } from "react-router-dom"
import { format } from "date-fns"
import { ArrowLeft, Plus, Pencil, Clock, AlertTriangle, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useActiveMachines } from "@/hooks/useMachines"
import { useShiftLogsForMachine } from "@/hooks/useShiftLog"

export function MachineShiftsPage() {
  const { machineId } = useParams<{ machineId: string }>()
  const navigate = useNavigate()

  const { data: machines } = useActiveMachines()
  const machine = machines?.find((m) => m.id === machineId)

  const { data: shiftLogs, isLoading } = useShiftLogsForMachine(machineId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/log")}
          className="mt-0.5"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {machine ? `${machine.code} — ${machine.name}` : "Machine Shifts"}
          </h1>
          <p className="text-muted-foreground">
            Recent shift logs {machine?.location ? `· ${machine.location}` : ""}
          </p>
        </div>
        <Button onClick={() => navigate(`/log/machine/${machineId}/new`)}>
          <Plus className="mr-2 h-4 w-4" />
          Log New Shift
        </Button>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading shift logs…</p>
      )}

      {/* Shift log list */}
      {!isLoading && (shiftLogs ?? []).length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No shift logs recorded for this machine yet.
            </p>
            <Button onClick={() => navigate(`/log/machine/${machineId}/new`)}>
              <Plus className="mr-2 h-4 w-4" />
              Log First Shift
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {(shiftLogs ?? []).map((log) => {
          const shift = log.shifts
          const totalDowntime = log.downtime_entries.reduce(
            (sum, e) => sum + e.minutes,
            0
          )
          const totalProduced = log.production_entries.reduce(
            (sum, e) => sum + e.qty_produced,
            0
          )
          const totalRejected = log.production_entries.reduce(
            (sum, e) => sum + e.qty_rejected,
            0
          )

          return (
            <Card key={log.id} className="transition-colors hover:bg-accent/30">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold">
                    {format(new Date(log.log_date + "T00:00:00"), "EEE, MMM d, yyyy")}
                    <span className="ml-2 font-normal text-muted-foreground">
                      · {shift?.name} ({shift?.start_time?.slice(0, 5)}–
                      {shift?.end_time?.slice(0, 5)})
                    </span>
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(`/log/machine/${machineId}/edit/${log.id}`)
                    }
                  >
                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* KPI summary row */}
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-red-500" />
                    <span className="text-muted-foreground">Downtime:</span>
                    <span className="font-medium">
                      {totalDowntime} min
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-green-500" />
                    <span className="text-muted-foreground">Produced:</span>
                    <span className="font-medium">{totalProduced} pcs</span>
                  </div>
                  {totalRejected > 0 && (
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      <span className="text-muted-foreground">Rejected:</span>
                      <span className="font-medium text-amber-600">
                        {totalRejected} pcs
                      </span>
                    </div>
                  )}
                </div>

                {/* Downtime breakdown */}
                {log.downtime_entries.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">
                        Downtime Breakdown
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {log.downtime_entries.map((dt) => (
                          <Badge
                            key={dt.id}
                            variant="secondary"
                            className="text-xs"
                          >
                            {dt.category.replace(/_/g, " ")} — {dt.minutes}m
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Production breakdown */}
                {log.production_entries.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">
                        Production Breakdown
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {log.production_entries.map((pe) => (
                          <Badge
                            key={pe.id}
                            variant="outline"
                            className="text-xs"
                          >
                            {pe.part_numbers?.code ?? pe.part_number_id} — {pe.qty_produced} pcs
                            {pe.qty_rejected > 0 &&
                              ` (${pe.qty_rejected} rej)`}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Notes */}
                {log.notes && (
                  <>
                    <Separator />
                    <p className="text-sm text-muted-foreground italic">
                      {log.notes}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
