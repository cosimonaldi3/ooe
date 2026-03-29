import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DOWNTIME_CATEGORIES, type DowntimeCategory } from "@/types/database"

export interface DowntimeRow {
  id: string
  category: DowntimeCategory | ""
  minutes: number
  notes: string
}

interface DowntimeSectionProps {
  entries: DowntimeRow[]
  onChange: (entries: DowntimeRow[]) => void
}

let counter = 0
function newId() {
  return `dt-${++counter}-${Date.now()}`
}

export function DowntimeSection({ entries, onChange }: DowntimeSectionProps) {
  const addRow = () => {
    onChange([...entries, { id: newId(), category: "", minutes: 0, notes: "" }])
  }

  const removeRow = (id: string) => {
    onChange(entries.filter((e) => e.id !== id))
  }

  const updateRow = (id: string, field: keyof DowntimeRow, value: string | number) => {
    onChange(
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Downtime Entries</h3>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Add
        </Button>
      </div>

      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground">No downtime entries yet.</p>
      )}

      <div className="space-y-2">
        {entries.map((entry) => (
          <div key={entry.id} className="flex items-start gap-2">
            <Select
              value={entry.category}
              onValueChange={(v) => updateRow(entry.id, "category", v)}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {DOWNTIME_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="number"
              placeholder="Min"
              className="w-[80px]"
              value={entry.minutes || ""}
              onChange={(e) => updateRow(entry.id, "minutes", Number(e.target.value))}
            />

            <Input
              placeholder="Notes (optional)"
              className="flex-1"
              value={entry.notes}
              onChange={(e) => updateRow(entry.id, "notes", e.target.value)}
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeRow(entry.id)}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
