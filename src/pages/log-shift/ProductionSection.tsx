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
import type { MachinePnCapacity, PartNumber } from "@/types/database"

export interface ProductionRow {
  id: string
  part_number_id: string
  qty_produced: number
  qty_rejected: number
}

interface ProductionSectionProps {
  entries: ProductionRow[]
  onChange: (entries: ProductionRow[]) => void
  availablePartNumbers: (MachinePnCapacity & { part_numbers: { code: string; description: string } })[]
  allPartNumbers: PartNumber[]
}

let counter = 0
function newId() {
  return `pr-${++counter}-${Date.now()}`
}

export function ProductionSection({
  entries,
  onChange,
  availablePartNumbers,
  allPartNumbers,
}: ProductionSectionProps) {
  // Build lookup for PNs that have capacity records for selected machine
  const availablePnIds = new Set(availablePartNumbers.map((c) => c.part_number_id))
  const pnOptions = allPartNumbers.filter((pn) => availablePnIds.has(pn.id))

  const addRow = () => {
    onChange([...entries, { id: newId(), part_number_id: "", qty_produced: 0, qty_rejected: 0 }])
  }

  const removeRow = (id: string) => {
    onChange(entries.filter((e) => e.id !== id))
  }

  const updateRow = (id: string, field: keyof ProductionRow, value: string | number) => {
    onChange(
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Production Entries</h3>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Add
        </Button>
      </div>

      {entries.length === 0 && (
        <p className="text-sm text-muted-foreground">No production entries yet.</p>
      )}

      <div className="space-y-2">
        {entries.map((entry) => (
          <div key={entry.id} className="flex items-start gap-2">
            <Select
              value={entry.part_number_id}
              onValueChange={(v) => updateRow(entry.id, "part_number_id", v)}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Part Number" />
              </SelectTrigger>
              <SelectContent>
                {pnOptions.map((pn) => (
                  <SelectItem key={pn.id} value={pn.id}>
                    {pn.code} — {pn.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="number"
              placeholder="Qty Produced"
              className="w-[120px]"
              value={entry.qty_produced || ""}
              onChange={(e) => updateRow(entry.id, "qty_produced", Number(e.target.value))}
            />

            <Input
              type="number"
              placeholder="Qty Rejected"
              className="w-[120px]"
              value={entry.qty_rejected || ""}
              onChange={(e) => updateRow(entry.id, "qty_rejected", Number(e.target.value))}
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
