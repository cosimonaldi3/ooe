import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import type { VOee } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const COLORS = [
  "hsl(221, 83%, 53%)",
  "hsl(160, 60%, 45%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 72%, 51%)",
  "hsl(280, 65%, 60%)",
  "hsl(200, 80%, 50%)",
  "hsl(340, 70%, 55%)",
  "hsl(100, 50%, 45%)",
]

interface OeeTrendChartProps {
  data: VOee[]
}

export function OeeTrendChart({ data }: OeeTrendChartProps) {
  // Group by date, with one OEE value per machine per date (average if multiple shifts)
  const machines = [...new Set(data.map((d) => d.machine_code))]

  const dateMap = new Map<string, Record<string, { sum: number; count: number }>>()
  for (const row of data) {
    if (!dateMap.has(row.log_date)) dateMap.set(row.log_date, {})
    const dateEntry = dateMap.get(row.log_date)!
    if (!dateEntry[row.machine_code]) dateEntry[row.machine_code] = { sum: 0, count: 0 }
    dateEntry[row.machine_code].sum += row.oee_pct ?? 0
    dateEntry[row.machine_code].count += 1
  }

  const chartData = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, machines_data]) => {
      const row: Record<string, unknown> = { date }
      for (const [code, { sum, count }] of Object.entries(machines_data)) {
        row[code] = Number((sum / count).toFixed(1))
      }
      return row
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">OEE % Trend Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} unit="%" />
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend />
            {machines.map((code, i) => (
              <Line
                key={code}
                type="monotone"
                dataKey={code}
                name={code}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
