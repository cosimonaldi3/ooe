import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import type { VDowntimeByCategory } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DOWNTIME_CATEGORIES } from "@/types/database"

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
  "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280", "#14b8a6",
]

interface ParetoChartProps {
  data: VDowntimeByCategory[]
}

export function ParetoChart({ data }: ParetoChartProps) {
  // Aggregate total minutes by category
  const catMap = new Map<string, number>()
  for (const row of data) {
    catMap.set(row.category, (catMap.get(row.category) ?? 0) + row.total_minutes)
  }

  const labelMap = new Map<string, string>(DOWNTIME_CATEGORIES.map((c) => [c.value, c.label]))

  const chartData = Array.from(catMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([category, minutes]) => ({
      category: labelMap.get(category) ?? category,
      minutes: Number(minutes.toFixed(1)),
    }))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Downtime Pareto (minutes)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 120 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="category" type="category" width={110} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `${v} min`} />
            <Bar dataKey="minutes" name="Minutes" radius={[0, 4, 4, 0]}>
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
