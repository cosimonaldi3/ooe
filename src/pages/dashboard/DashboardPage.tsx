import { useState, useMemo } from "react"
import { format, subDays } from "date-fns"
import { Activity, Clock, CheckCircle, Percent } from "lucide-react"
import { DatePicker } from "@/components/ui/date-picker"
import { MultiSelect } from "@/components/MultiSelect"
import { useActiveMachines } from "@/hooks/useMachines"
import { useOeeData, useShiftTimeBreakdown, useDowntimeByCategory } from "@/hooks/useOEE"
import { KpiCard } from "./KpiCard"
import { OeeBarChart } from "./OeeBarChart"
import { OeeTrendChart } from "./OeeTrendChart"
import { ParetoChart } from "./ParetoChart"
import { TimeBreakdownChart } from "./TimeBreakdownChart"

export function DashboardPage() {
  const [dateFrom, setDateFrom] = useState<Date>(subDays(new Date(), 7))
  const [dateTo, setDateTo] = useState<Date>(new Date())
  const [selectedMachines, setSelectedMachines] = useState<string[]>([])

  const { data: machines } = useActiveMachines()

  const dateFromStr = format(dateFrom, "yyyy-MM-dd")
  const dateToStr = format(dateTo, "yyyy-MM-dd")
  const machineCodes = selectedMachines.length > 0 ? selectedMachines : undefined

  const { data: oeeData, isLoading: loadingOee } = useOeeData(dateFromStr, dateToStr, machineCodes)
  const { data: breakdownData } = useShiftTimeBreakdown(dateFromStr, dateToStr, machineCodes)
  const { data: downtimeData } = useDowntimeByCategory(dateFromStr, dateToStr, machineCodes)

  const machineOptions = useMemo(
    () => (machines ?? []).map((m) => ({ value: m.code, label: `${m.code} — ${m.name}` })),
    [machines]
  )

  const kpis = useMemo(() => {
    if (!oeeData || oeeData.length === 0) {
      return { oee: 0, availability: 0, performance: 0, quality: 0 }
    }
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
    return {
      oee: avg(oeeData.map((d) => d.oee_pct ?? 0)),
      availability: avg(oeeData.map((d) => d.availability_pct ?? 0)),
      performance: avg(oeeData.map((d) => d.performance_pct ?? 0)),
      quality: avg(oeeData.map((d) => d.quality_pct ?? 0)),
    }
  }, [oeeData])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">OEE overview and analytics</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <DatePicker date={dateFrom} onDateChange={(d) => d && setDateFrom(d)} placeholder="From" />
        <span className="text-muted-foreground">→</span>
        <DatePicker date={dateTo} onDateChange={(d) => d && setDateTo(d)} placeholder="To" />
        <MultiSelect
          options={machineOptions}
          selected={selectedMachines}
          onSelectionChange={setSelectedMachines}
          placeholder="All machines"
          className="w-[240px]"
        />
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="OEE"
          value={loadingOee ? "..." : `${kpis.oee.toFixed(1)}%`}
          description="Overall Equipment Effectiveness"
          icon={<Percent className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Availability"
          value={loadingOee ? "..." : `${kpis.availability.toFixed(1)}%`}
          description="Uptime vs planned time"
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Performance"
          value={loadingOee ? "..." : `${kpis.performance.toFixed(1)}%`}
          description="Actual vs ideal speed"
          icon={<Activity className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Quality"
          value={loadingOee ? "..." : `${kpis.quality.toFixed(1)}%`}
          description="Good parts vs total"
          icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <OeeBarChart data={oeeData ?? []} />
        <OeeTrendChart data={oeeData ?? []} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ParetoChart data={downtimeData ?? []} />
        <TimeBreakdownChart data={breakdownData ?? []} />
      </div>
    </div>
  )
}
