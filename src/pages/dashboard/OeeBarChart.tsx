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
import type { VOee } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface OeeBarChartProps {
  data: VOee[]
}

export function OeeBarChart({ data }: OeeBarChartProps) {
  // Aggregate OEE % per machine (average)
  const machineMap = new Map<string, { sum: number; count: number; name: string }>()

  for (const row of data) {
    const existing = machineMap.get(row.machine_code) ?? { sum: 0, count: 0, name: row.machine_name }
    existing.sum += row.oee_pct ?? 0
    existing.count += 1
    machineMap.set(row.machine_code, existing)
  }

  const chartData = Array.from(machineMap.entries()).map(([code, { sum, count }]) => ({
    machine: code,
    oee: Number((sum / count).toFixed(1)),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">OEE % per Machine</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="machine" />
            <YAxis domain={[0, 100]} unit="%" />
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend />
            <Bar dataKey="oee" name="OEE %" fill="hsl(221, 83%, 53%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
