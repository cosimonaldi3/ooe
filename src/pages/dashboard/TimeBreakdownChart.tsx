import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import type { VShiftTimeBreakdown } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface TimeBreakdownChartProps {
  data: VShiftTimeBreakdown[]
}

export function TimeBreakdownChart({ data }: TimeBreakdownChartProps) {
  const chartData = data.map((row) => ({
    label: `${row.machine_code} / ${row.shift_name} / ${row.log_date}`,
    "Active Production": Number((row.active_production_sec / 60).toFixed(1)),
    "Logged Downtime": Number((row.logged_downtime_sec / 60).toFixed(1)),
    "Unlogged Lost": Number((row.unlogged_lost_sec / 60).toFixed(1)),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Time Breakdown per Shift (minutes)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" angle={-25} textAnchor="end" height={80} tick={{ fontSize: 10 }} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Active Production" stackId="a" fill="#22c55e" />
            <Bar dataKey="Logged Downtime" stackId="a" fill="#ef4444" />
            <Bar dataKey="Unlogged Lost" stackId="a" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
