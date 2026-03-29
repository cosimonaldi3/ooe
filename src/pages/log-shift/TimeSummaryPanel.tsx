import { useMemo } from "react"
import type { DowntimeRow } from "./DowntimeSection"
import type { ProductionRow } from "./ProductionSection"
import type { MachinePnCapacity } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface TimeSummaryPanelProps {
  shiftMinutes: number
  downtimeEntries: DowntimeRow[]
  productionEntries: ProductionRow[]
  capacities: MachinePnCapacity[]
}

export function TimeSummaryPanel({
  shiftMinutes,
  downtimeEntries,
  productionEntries,
  capacities,
}: TimeSummaryPanelProps) {
  const summary = useMemo(() => {
    const loggedDowntime = downtimeEntries.reduce((sum, e) => sum + (e.minutes || 0), 0)

    // Build cycle time lookup: part_number_id -> cycle_time_sec
    const cycleTimeMap = new Map<string, number>()
    for (const cap of capacities) {
      cycleTimeMap.set(cap.part_number_id, cap.cycle_time_sec)
    }

    const activeProductionSec = productionEntries.reduce((sum, e) => {
      const cycleTime = cycleTimeMap.get(e.part_number_id) ?? 0
      return sum + e.qty_produced * cycleTime
    }, 0)

    const activeProductionMin = activeProductionSec / 60
    const unloggedMin = Math.max(0, shiftMinutes - loggedDowntime - activeProductionMin)

    return {
      shiftTotal: shiftMinutes,
      loggedDowntime,
      activeProduction: activeProductionMin,
      unlogged: unloggedMin,
    }
  }, [shiftMinutes, downtimeEntries, productionEntries, capacities])

  const total = summary.shiftTotal || 1
  const prodPct = (summary.activeProduction / total) * 100
  const dtPct = (summary.loggedDowntime / total) * 100
  const unlogPct = (summary.unlogged / total) * 100

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Time Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-4 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">Shift Total</p>
            <p className="font-semibold">{summary.shiftTotal} min</p>
          </div>
          <div>
            <p className="text-muted-foreground">Logged Downtime</p>
            <p className="font-semibold text-red-600">{summary.loggedDowntime.toFixed(0)} min</p>
          </div>
          <div>
            <p className="text-muted-foreground">Active Production</p>
            <p className="font-semibold text-green-600">{summary.activeProduction.toFixed(1)} min</p>
          </div>
          <div>
            <p className="text-muted-foreground">Unlogged Time</p>
            <p className="font-semibold text-amber-600">{summary.unlogged.toFixed(1)} min</p>
          </div>
        </div>

        {/* Segmented bar */}
        <div className="flex h-6 w-full overflow-hidden rounded-md">
          {prodPct > 0 && (
            <div
              className="flex items-center justify-center bg-green-500 text-[10px] font-medium text-white"
              style={{ width: `${prodPct}%` }}
              title={`Production: ${summary.activeProduction.toFixed(1)} min`}
            >
              {prodPct > 8 ? `${prodPct.toFixed(0)}%` : ""}
            </div>
          )}
          {dtPct > 0 && (
            <div
              className="flex items-center justify-center bg-red-500 text-[10px] font-medium text-white"
              style={{ width: `${dtPct}%` }}
              title={`Downtime: ${summary.loggedDowntime.toFixed(0)} min`}
            >
              {dtPct > 8 ? `${dtPct.toFixed(0)}%` : ""}
            </div>
          )}
          {unlogPct > 0 && (
            <div
              className="flex items-center justify-center bg-amber-400 text-[10px] font-medium text-white"
              style={{ width: `${unlogPct}%` }}
              title={`Unlogged: ${summary.unlogged.toFixed(1)} min`}
            >
              {unlogPct > 8 ? `${unlogPct.toFixed(0)}%` : ""}
            </div>
          )}
        </div>

        <div className="flex gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm bg-green-500" /> Production
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm bg-red-500" /> Downtime
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm bg-amber-400" /> Unlogged
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
